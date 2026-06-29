import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { promises as fs } from "fs"
import path from "path"

// ── Keamanan upload ──────────────────────────────────────────────
// Tipe upload yang diizinkan (dipakai sebagai segmen folder → cegah path traversal).
const IMAGE_TYPES = new Set(["logo", "cover", "gallery", "avatar", "general"])
const DOC_TYPES = new Set(["doc"])
const ALLOWED_TYPES = new Set([...IMAGE_TYPES, ...DOC_TYPES])

// Ekstensi yang diizinkan per kategori (cegah unrestricted upload / stored XSS: tolak .html/.svg/.js dll).
const EXT_BY_CATEGORY: Record<string, Set<string>> = {
  image: new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]),
  doc: new Set([".pdf"]),
}

const SLUG_RE = /^[a-z0-9-]{1,64}$/
const MAX_SIZE = 5 * 1024 * 1024 // 5 MB

// Validasi isi berkas (magic bytes) — jangan percaya nama/MIME dari klien.
function sniffCategory(buf: Buffer): "image" | "doc" | null {
  if (buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image" // PNG
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image" // JPEG
  if (buf.length >= 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "image" // WEBP
  if (buf.length >= 4 && buf.toString("ascii", 0, 4) === "GIF8") return "image" // GIF
  if (buf.length >= 5 && buf.toString("ascii", 0, 5) === "%PDF-") return "doc" // PDF
  return null
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session || !session.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  const userId = (session.user as any).id

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null
    const orgSlug = formData.get("orgSlug") as string | null
    const uploadType = (formData.get("type") as string || "general").toLowerCase()

    if (!file || !orgSlug) {
      return NextResponse.json({ success: false, message: "File dan orgSlug wajib diisi." }, { status: 400 })
    }

    // Validasi parameter yang dipakai dalam path SEBELUM menyentuh filesystem.
    if (!ALLOWED_TYPES.has(uploadType)) {
      return NextResponse.json({ success: false, message: "Tipe upload tidak valid." }, { status: 400 })
    }
    if (!SLUG_RE.test(orgSlug)) {
      return NextResponse.json({ success: false, message: "Slug organisasi tidak valid." }, { status: 400 })
    }

    // 1. Verifikasi kepemilikan/membership user di organisasi tersebut
    const org = await prisma.organization.findUnique({
      where: { slug: orgSlug },
      include: {
        memberships: {
          where: { userId }
        }
      }
    })

    if (!org) {
      return NextResponse.json({ success: false, message: "Organisasi tidak ditemukan." }, { status: 404 })
    }

    // Jika bukan Super Admin, harus ada membership di org tersebut
    const isSuperAdmin = org.memberships.some(m => m.role === "SUPER_ADMIN")
    if (!isSuperAdmin && org.memberships.length === 0) {
      return NextResponse.json({ success: false, message: "Anda tidak memiliki akses ke organisasi ini." }, { status: 403 })
    }

    // 2. Validasi ukuran, ekstensi, dan ISI berkas (magic bytes).
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ success: false, message: "Ukuran berkas melebihi 5 MB." }, { status: 400 })
    }

    const category = IMAGE_TYPES.has(uploadType) ? "image" : "doc"
    const fileExtension = path.extname(file.name).toLowerCase()
    if (!EXT_BY_CATEGORY[category].has(fileExtension)) {
      return NextResponse.json({ success: false, message: "Ekstensi berkas tidak diizinkan." }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    if (sniffCategory(buffer) !== category) {
      return NextResponse.json({ success: false, message: "Isi berkas tidak cocok dengan tipe yang diizinkan." }, { status: 400 })
    }

    // 3. Siapkan folder tujuan & pastikan path TETAP di dalam folder uploads (defense-in-depth).
    const baseDir = path.resolve(process.cwd(), "public", "uploads")
    const uploadDir = path.join(baseDir, orgSlug, uploadType)
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}${fileExtension}`
    const filePath = path.resolve(uploadDir, fileName)

    if (filePath !== path.normalize(filePath) || !filePath.startsWith(baseDir + path.sep)) {
      return NextResponse.json({ success: false, message: "Jalur berkas tidak valid." }, { status: 400 })
    }

    await fs.mkdir(uploadDir, { recursive: true })
    await fs.writeFile(filePath, buffer)

    // Kembalikan URL publik relatif
    const fileUrl = `/uploads/${orgSlug}/${uploadType}/${fileName}`
    return NextResponse.json({
      success: true,
      message: "Berkas berhasil diunggah!",
      url: fileUrl
    })
  } catch (error: any) {
    console.error("Upload error:", error)
    return NextResponse.json({ success: false, message: error.message || "Gagal mengunggah berkas." }, { status: 500 })
  }
}
