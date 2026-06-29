"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { PostType, PostStatus, OrgRole } from "@prisma/client"
import { hasRole, requireRole, assertOrgOwnership } from "@/lib/rbac"
import { revalidatePath } from "next/cache"

import { postSchema } from "@/lib/validations/post"
import { isRateLimited } from "@/lib/rate-limit"
import { notifyUsers } from "@/lib/notify"
import { broadcastTelegram } from "@/lib/telegram"
import { sendOrgBroadcastEmail, escapeHtml } from "@/lib/mailer"

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "")
}

/**
 * Membuat postingan baru (Berita/Blog)
 */
export async function createPost(formData: FormData) {
  const session = await auth()
  if (!session || !session.user) {
    return { success: false, message: "Anda harus masuk terlebih dahulu." }
  }

  const userId = (session.user as any).id
  const title = formData.get("title") as string
  const content = formData.get("content") as string
  const type = formData.get("type") as PostType
  const organizationId = formData.get("organizationId") as string
  const coverImage = formData.get("coverImage") as string || null

  const validation = postSchema.safeParse({ title, content, type, organizationId, coverImage })
  if (!validation.success) {
    return { success: false, message: validation.error.issues[0].message }
  }

  // Rate Limiting: Batasi 5 postingan per menit untuk mencegah spam
  if (isRateLimited(`post-${userId}`, 5, 60000)) {
    return { success: false, message: "Terlalu banyak membuat postingan. Silakan tunggu 1 menit." }
  }

  try {
    // 1. Cek kepemilikan/anggota di organisasi tersebut
    await assertOrgOwnership(userId, organizationId)

    // 2. Tentukan status postingan awal
    // - Berita (NEWS) oleh admin bisa langsung PUBLISHED
    // - Blog oleh mahasiswa default DRAFT
    let status: PostStatus = PostStatus.DRAFT
    if (type === PostType.NEWS) {
      const isOrgAdmin = await hasRole(userId, [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN, OrgRole.ORG_EDITOR], organizationId)
      if (isOrgAdmin) {
        status = PostStatus.PUBLISHED
      }
    }

    const baseSlug = slugify(title)
    const uniqueSuffix = Math.floor(1000 + Math.random() * 9000)
    const slug = `${baseSlug}-${uniqueSuffix}`

    const post = await prisma.post.create({
      data: {
        title,
        slug,
        content,
        coverImage,
        type,
        status,
        authorId: userId,
        organizationId,
      }
    })

    revalidatePath("/dashboard/berita")
    revalidatePath(`/${post.slug}`)

    // Auto-broadcast ke Telegram untuk berita resmi yang langsung terbit (best-effort)
    if (status === PostStatus.PUBLISHED && type === PostType.NEWS) {
      const org = await prisma.organization.findUnique({
        where: { id: organizationId },
        select: { slug: true, name: true },
      })
      if (org) {
        const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000"
        const url = `http://${org.slug}.${rootDomain}/berita`
        // Escape konten user untuk parse_mode HTML (Telegram & email)
        const safeTitle = escapeHtml(title)
        const safeOrg = escapeHtml(org.name)
        await broadcastTelegram(
          organizationId,
          `📰 <b>${safeTitle}</b>\n\nBerita baru dari ${safeOrg}.\n${url}`
        )
        await sendOrgBroadcastEmail(
          organizationId,
          `Berita baru: ${title}`,
          `<h2>${safeTitle}</h2><p>Berita baru telah dipublikasikan oleh ${safeOrg}.</p><p><a href="${url}">${url}</a></p>`
        )
      }
    }

    return {
      success: true,
      message: status === PostStatus.PUBLISHED
        ? "Berita berhasil diterbitkan!"
        : "Postingan berhasil disimpan sebagai draf.",
      post
    }
  } catch (error: any) {
    console.error("Create post error:", error)
    return { success: false, message: error.message || "Gagal membuat postingan." }
  }
}

/**
 * Mengirim tulisan BLOG oleh mahasiswa umum melalui halaman publik /tulis.
 *
 * Berbeda dengan createPost: TIDAK menuntut keanggotaan org (mahasiswa umum
 * belum tentu pengurus). Aman karena status dipaksa PENDING_REVIEW — tulisan
 * baru tampil publik setelah reviewer organisasi menyetujui (KONSEP 4.2).
 */
export async function submitStudentBlog(formData: FormData) {
  const session = await auth()
  if (!session || !session.user) {
    return { success: false, message: "Anda harus masuk terlebih dahulu untuk menulis blog." }
  }

  const userId = (session.user as any).id
  const title = formData.get("title") as string
  const content = formData.get("content") as string
  const organizationId = formData.get("organizationId") as string
  const coverImage = (formData.get("coverImage") as string) || null

  // Tipe selalu BLOG untuk jalur ini
  const validation = postSchema.safeParse({ title, content, type: "BLOG", organizationId, coverImage })
  if (!validation.success) {
    return { success: false, message: validation.error.issues[0].message }
  }

  // Rate limiting: cegah spam kiriman blog
  if (isRateLimited(`blog-${userId}`, 3, 60000)) {
    return { success: false, message: "Terlalu banyak kiriman tulisan. Silakan tunggu 1 menit." }
  }

  try {
    // 1. Pastikan akun aktif
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user || user.status !== "ACTIVE") {
      return { success: false, message: "Akun Anda tidak aktif." }
    }

    // 2. Pastikan organisasi tujuan valid & aktif
    const org = await prisma.organization.findUnique({ where: { id: organizationId } })
    if (!org || !org.active) {
      return { success: false, message: "Organisasi tujuan tidak valid." }
    }

    const baseSlug = slugify(title)
    const uniqueSuffix = Math.floor(1000 + Math.random() * 9000)
    const slug = `${baseSlug}-${uniqueSuffix}`

    // 3. Blog mahasiswa WAJIB lewat review → langsung PENDING_REVIEW
    const post = await prisma.post.create({
      data: {
        title,
        slug,
        content,
        coverImage,
        type: PostType.BLOG,
        status: PostStatus.PENDING_REVIEW,
        authorId: userId,
        organizationId,
      },
    })

    // Notifikasi ke reviewer/admin organisasi tujuan
    const reviewers = await prisma.membership.findMany({
      where: {
        orgId: organizationId,
        role: { in: [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN, OrgRole.REVIEWER] },
      },
      select: { userId: true },
    })
    await notifyUsers(
      reviewers.map((r) => r.userId),
      {
        title: "Tulisan blog baru menunggu review",
        body: `"${title}" dikirim oleh ${user.name} dan menunggu persetujuan.`,
        link: "/dashboard/review",
        type: "REVIEW",
      }
    )

    revalidatePath("/dashboard/review")
    revalidatePath("/dashboard/tulisan-saya")
    revalidatePath("/blog")

    return {
      success: true,
      message: "Tulisan Anda berhasil dikirim dan menunggu review redaksi organisasi.",
      post,
    }
  } catch (error: any) {
    console.error("Submit student blog error:", error)
    return { success: false, message: error.message || "Gagal mengirim tulisan." }
  }
}

/**
 * Mengubah status postingan menjadi PENDING_REVIEW untuk antrean review
 */
export async function submitForReview(postId: string) {
  const session = await auth()
  if (!session || !session.user) {
    return { success: false, message: "Unauthorized" }
  }

  const userId = (session.user as any).id

  try {
    const post = await prisma.post.findUnique({
      where: { id: postId }
    })

    if (!post) {
      return { success: false, message: "Postingan tidak ditemukan." }
    }

    if (post.authorId !== userId) {
      return { success: false, message: "Akses ditolak: Anda bukan penulis postingan ini." }
    }

    if (post.status !== PostStatus.DRAFT && post.status !== PostStatus.REJECTED) {
      return { success: false, message: "Hanya postingan draf/ditolak yang bisa diajukan." }
    }

    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: {
        status: PostStatus.PENDING_REVIEW,
        rejectReason: null // bersihkan alasan penolakan sebelumnya
      }
    })

    revalidatePath("/dashboard/berita")
    return {
      success: true,
      message: "Postingan berhasil diajukan untuk review redaksi.",
      post: updatedPost
    }
  } catch (error) {
    console.error("Submit review error:", error)
    return { success: false, message: "Gagal mengajukan review." }
  }
}

/**
 * 🔒 REVIEW POST (Menyetujui / Menolak draf blog) — Oleh Editor/Admin/Reviewer
 */
export async function reviewPost(postId: string, action: "PUBLISH" | "REJECT", rejectReason?: string) {
  const session = await auth()
  if (!session || !session.user) {
    return { success: false, message: "Unauthorized" }
  }

  const userId = (session.user as any).id

  try {
    const post = await prisma.post.findUnique({
      where: { id: postId }
    })

    if (!post) {
      return { success: false, message: "Postingan tidak ditemukan." }
    }

    // Pastikan user memiliki wewenang reviewer di organisasi postingan tersebut
    await requireRole(userId, [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN, OrgRole.REVIEWER], post.organizationId)

    const status = action === "PUBLISH" ? PostStatus.PUBLISHED : PostStatus.REJECTED

    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: {
        status,
        rejectReason: action === "REJECT" ? (rejectReason || "Ditolak oleh editor.") : null
      }
    })

    // Notifikasi hasil review ke penulis
    await notifyUsers([updatedPost.authorId], {
      title: action === "PUBLISH" ? "Tulisan Anda diterbitkan" : "Tulisan Anda perlu revisi",
      body:
        action === "PUBLISH"
          ? `"${updatedPost.title}" telah disetujui dan diterbitkan.`
          : `"${updatedPost.title}" ditolak: ${rejectReason || "Ditolak oleh editor."}`,
      link: "/dashboard/tulisan-saya",
      type: "REVIEW",
    })

    revalidatePath("/dashboard/review")
    revalidatePath("/dashboard/berita")
    revalidatePath(`/${updatedPost.slug}`)

    return {
      success: true,
      message: action === "PUBLISH"
        ? "Postingan berhasil disetujui & diterbitkan!"
        : "Postingan ditolak dan dikembalikan ke draf penulis.",
      post: updatedPost
    }
  } catch (error: any) {
    console.error("Review post error:", error)
    return { success: false, message: error.message || "Gagal melakukan review." }
  }
}

/**
 * Menghapus postingan
 */
export async function deletePost(postId: string) {
  const session = await auth()
  if (!session || !session.user) {
    return { success: false, message: "Unauthorized" }
  }

  const userId = (session.user as any).id

  try {
    const post = await prisma.post.findUnique({
      where: { id: postId }
    })

    if (!post) {
      return { success: false, message: "Postingan tidak ditemukan." }
    }

    // Penulis or admin bisa menghapus
    const isAdmin = await hasRole(userId, [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN], post.organizationId)
    const isAuthor = post.authorId === userId

    if (!isAuthor && !isAdmin) {
      return { success: false, message: "Akses ditolak: Anda tidak memiliki hak menghapus postingan ini." }
    }

    await prisma.post.delete({
      where: { id: postId }
    })

    revalidatePath("/dashboard/berita")
    return { success: true, message: "Postingan berhasil dihapus." }
  } catch (error) {
    console.error("Delete post error:", error)
    return { success: false, message: "Gagal menghapus postingan." }
  }
}
