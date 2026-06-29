"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { OrgRole } from "@prisma/client"
import { hasRole } from "@/lib/rbac"
import { revalidatePath } from "next/cache"
import { alumniSchema } from "@/lib/validations/alumni"

const ADMIN_ROLES = [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN]

/** Pendaftaran mandiri alumni oleh user login. Masuk antrean verifikasi (verified=false). */
export async function registerAlumni(formData: FormData) {
  try {
    const session = await auth()
    if (!session?.user) return { success: false, message: "Anda harus masuk untuk mendaftar." }
    const userId = (session.user as any).id

    const data = {
      name: formData.get("name") as string,
      nim: (formData.get("nim") as string) || null,
      jurusan: (formData.get("jurusan") as string) || null,
      angkatan: (formData.get("angkatan") as string) || null,
      graduationYear: (formData.get("graduationYear") as string) || null,
      currentJob: (formData.get("currentJob") as string) || null,
      company: (formData.get("company") as string) || null,
      bio: (formData.get("bio") as string) || null,
      linkedin: (formData.get("linkedin") as string) || null,
      email: (formData.get("email") as string) || "",
    }
    const v = alumniSchema.safeParse(data)
    if (!v.success) return { success: false, message: v.error.issues[0].message }

    const existing = await prisma.alumni.findUnique({ where: { userId } })
    if (existing) {
      return { success: false, message: "Anda sudah terdaftar sebagai alumni." }
    }

    await prisma.alumni.create({
      data: {
        userId,
        name: v.data.name,
        nim: v.data.nim,
        jurusan: v.data.jurusan,
        angkatan: v.data.angkatan,
        graduationYear: v.data.graduationYear,
        currentJob: v.data.currentJob,
        company: v.data.company,
        bio: v.data.bio,
        linkedin: v.data.linkedin,
        email: v.data.email || null,
        verified: false,
      },
    })

    revalidatePath("/alumni")
    revalidatePath("/dashboard/alumni")
    return { success: true, message: "Pendaftaran alumni terkirim. Menunggu verifikasi admin." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal mendaftar alumni." }
  }
}

/** Admin: verifikasi alumni. */
export async function verifyAlumni(id: string, verified: boolean) {
  try {
    const session = await auth()
    if (!session?.user) return { success: false, message: "Unauthorized" }
    const userId = (session.user as any).id
    if (!(await hasRole(userId, ADMIN_ROLES))) {
      return { success: false, message: "Akses ditolak: hanya admin yang dapat memverifikasi." }
    }
    await prisma.alumni.update({ where: { id }, data: { verified } })
    revalidatePath("/alumni")
    revalidatePath("/dashboard/alumni")
    return { success: true, message: verified ? "Alumni diverifikasi." : "Verifikasi dicabut." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal memproses." }
  }
}

/** Admin: hapus data alumni. */
export async function deleteAlumni(id: string) {
  try {
    const session = await auth()
    if (!session?.user) return { success: false, message: "Unauthorized" }
    const userId = (session.user as any).id
    if (!(await hasRole(userId, ADMIN_ROLES))) {
      return { success: false, message: "Akses ditolak." }
    }
    await prisma.alumni.delete({ where: { id } })
    revalidatePath("/alumni")
    revalidatePath("/dashboard/alumni")
    return { success: true, message: "Data alumni dihapus." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal menghapus." }
  }
}
