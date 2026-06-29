"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { OrgRole } from "@prisma/client"
import { requireRole } from "@/lib/rbac"
import { getActiveOrgId } from "@/lib/workspace"
import { revalidatePath } from "next/cache"
import { notifyUsers } from "@/lib/notify"
import { sendMail, escapeHtml } from "@/lib/mailer"
import { randomInt } from "crypto"
import { certificateSchema } from "@/lib/validations/certificate"

const ISSUER_ROLES = [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN, OrgRole.ORG_EDITOR]

// Kode verifikasi acak yang tidak dapat ditebak (CSPRNG). 13 char dari alfabet
// 32-karakter (tanpa karakter ambigu) ≈ 65 bit entropi.
function genCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let s = ""
  for (let i = 0; i < 13; i++) {
    s += chars[randomInt(chars.length)]
  }
  return `RHJ-${s}`
}

export async function issueCertificate(formData: FormData) {
  try {
    const session = await auth()
    if (!session?.user) return { success: false, message: "Anda harus masuk." }
    const userId = (session.user as any).id
    const orgId = await getActiveOrgId(userId)
    if (!orgId) return { success: false, message: "Tidak ada workspace organisasi aktif." }
    await requireRole(userId, ISSUER_ROLES, orgId)

    const data = {
      recipientName: formData.get("recipientName") as string,
      recipientNim: (formData.get("recipientNim") as string) || null,
      title: formData.get("title") as string,
      role: (formData.get("role") as string) || null,
      description: (formData.get("description") as string) || null,
      eventDate: (formData.get("eventDate") as string) || null,
    }
    const v = certificateSchema.safeParse(data)
    if (!v.success) return { success: false, message: v.error.issues[0].message }

    // Kaitkan ke akun User jika NIM cocok
    let recipientUserId: string | null = null
    if (v.data.recipientNim) {
      const u = await prisma.user.findUnique({ where: { nim: v.data.recipientNim } })
      recipientUserId = u?.id || null
    }

    // Pastikan kode unik
    let code = genCode()
    for (let attempt = 1; attempt <= 5; attempt++) {
      const exists = await prisma.certificate.findUnique({ where: { code } })
      if (!exists) break
      code = genCode()
    }

    await prisma.certificate.create({
      data: {
        code,
        recipientName: v.data.recipientName,
        recipientNim: v.data.recipientNim,
        recipientUserId,
        title: v.data.title,
        role: v.data.role,
        description: v.data.description,
        eventDate: v.data.eventDate ? new Date(v.data.eventDate) : null,
        organizationId: orgId,
        issuedById: userId,
      },
    })

    // Notifikasi + email ke penerima bila punya akun
    if (recipientUserId) {
      await notifyUsers([recipientUserId], {
        title: "Sertifikat baru untuk Anda",
        body: `Anda menerima sertifikat "${v.data.title}". Kode: ${code}`,
        link: "/sertifikat-saya",
        type: "CERTIFICATE",
      })
      const recipient = await prisma.user.findUnique({
        where: { id: recipientUserId },
        select: { email: true },
      })
      if (recipient?.email) {
        const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000"
        const verifyUrl = `http://${rootDomain}/cek-sertifikat/${code}`
        await sendMail(
          recipient.email,
          `Sertifikat: ${v.data.title}`,
          `<h2>Selamat, ${escapeHtml(v.data.recipientName)}!</h2>
           <p>Anda menerima e-sertifikat <b>${escapeHtml(v.data.title)}</b>.</p>
           <p>Kode verifikasi: <b>${code}</b></p>
           <p>Verifikasi keaslian di: <a href="${verifyUrl}">${verifyUrl}</a></p>`
        )
      }
    }

    revalidatePath("/dashboard/sertifikat")
    return { success: true, message: `Sertifikat diterbitkan. Kode verifikasi: ${code}` }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal menerbitkan sertifikat." }
  }
}

export async function deleteCertificate(id: string) {
  try {
    const session = await auth()
    if (!session?.user) return { success: false, message: "Anda harus masuk." }
    const userId = (session.user as any).id
    const cert = await prisma.certificate.findUnique({ where: { id } })
    if (!cert) return { success: false, message: "Sertifikat tidak ditemukan." }
    await requireRole(userId, ISSUER_ROLES, cert.organizationId)
    await prisma.certificate.delete({ where: { id } })
    revalidatePath("/dashboard/sertifikat")
    return { success: true, message: "Sertifikat dihapus." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal menghapus sertifikat." }
  }
}
