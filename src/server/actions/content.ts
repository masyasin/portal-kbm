"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { OrgRole } from "@prisma/client"
import { requireRole } from "@/lib/rbac"
import { getActiveOrgId } from "@/lib/workspace"
import { revalidatePath } from "next/cache"
import { documentSchema, galleryItemSchema, workProgramSchema } from "@/lib/validations/content"

// Peran yang boleh mengelola konten organisasi
const EDITOR_ROLES = [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN, OrgRole.ORG_EDITOR]

async function requireActiveOrgEditor() {
  const session = await auth()
  if (!session?.user) throw new Error("Anda harus masuk terlebih dahulu.")
  const userId = (session.user as any).id
  const orgId = await getActiveOrgId(userId)
  if (!orgId) throw new Error("Tidak ada workspace organisasi aktif.")
  await requireRole(userId, EDITOR_ROLES, orgId)
  return { userId, orgId }
}

/** Verifikasi entitas milik org aktif user (isolasi tenant) sebelum hapus. */
async function assertOwnedByActiveOrg(orgIdOfEntity: string, userId: string, activeOrgId: string) {
  if (orgIdOfEntity !== activeOrgId) {
    // Super admin boleh lintas org
    await requireRole(userId, [OrgRole.SUPER_ADMIN], orgIdOfEntity)
  }
}

// ─── Document (Download Center) ──────────────────────────────────
export async function createDocument(formData: FormData) {
  try {
    const { orgId, userId } = await requireActiveOrgEditor()
    const data = {
      title: formData.get("title") as string,
      description: (formData.get("description") as string) || null,
      fileUrl: formData.get("fileUrl") as string,
      fileType: (formData.get("fileType") as string) || null,
      fileSize: (formData.get("fileSize") as string) || null,
      category: (formData.get("category") as string) || "Umum",
    }
    const v = documentSchema.safeParse(data)
    if (!v.success) return { success: false, message: v.error.issues[0].message }

    await prisma.document.create({
      data: { ...v.data, organizationId: orgId, uploadedById: userId },
    })
    revalidatePath("/dashboard/dokumen")
    return { success: true, message: "Dokumen berhasil ditambahkan." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal menambah dokumen." }
  }
}

export async function deleteDocument(id: string) {
  try {
    const { orgId, userId } = await requireActiveOrgEditor()
    const doc = await prisma.document.findUnique({ where: { id } })
    if (!doc) return { success: false, message: "Dokumen tidak ditemukan." }
    await assertOwnedByActiveOrg(doc.organizationId, userId, orgId)
    await prisma.document.delete({ where: { id } })
    revalidatePath("/dashboard/dokumen")
    return { success: true, message: "Dokumen dihapus." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal menghapus dokumen." }
  }
}

// ─── GalleryItem (Galeri) ────────────────────────────────────────
export async function createGalleryItem(formData: FormData) {
  try {
    const { orgId } = await requireActiveOrgEditor()
    const data = {
      imageUrl: formData.get("imageUrl") as string,
      caption: (formData.get("caption") as string) || null,
      album: (formData.get("album") as string) || null,
    }
    const v = galleryItemSchema.safeParse(data)
    if (!v.success) return { success: false, message: v.error.issues[0].message }

    await prisma.galleryItem.create({ data: { ...v.data, organizationId: orgId } })
    revalidatePath("/dashboard/galeri")
    return { success: true, message: "Foto berhasil ditambahkan." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal menambah foto." }
  }
}

export async function deleteGalleryItem(id: string) {
  try {
    const { orgId, userId } = await requireActiveOrgEditor()
    const item = await prisma.galleryItem.findUnique({ where: { id } })
    if (!item) return { success: false, message: "Foto tidak ditemukan." }
    await assertOwnedByActiveOrg(item.organizationId, userId, orgId)
    await prisma.galleryItem.delete({ where: { id } })
    revalidatePath("/dashboard/galeri")
    return { success: true, message: "Foto dihapus." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal menghapus foto." }
  }
}

// ─── WorkProgram (Program Kerja) ─────────────────────────────────
export async function createWorkProgram(formData: FormData) {
  try {
    const { orgId } = await requireActiveOrgEditor()
    const data = {
      title: formData.get("title") as string,
      description: (formData.get("description") as string) || null,
      status: (formData.get("status") as string) || "PLANNED",
      period: (formData.get("period") as string) || null,
      budget: (formData.get("budget") as string) || null,
    }
    const v = workProgramSchema.safeParse(data)
    if (!v.success) return { success: false, message: v.error.issues[0].message }

    await prisma.workProgram.create({ data: { ...v.data, organizationId: orgId } })
    revalidatePath("/dashboard/program-kerja")
    return { success: true, message: "Program kerja berhasil ditambahkan." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal menambah program kerja." }
  }
}

export async function deleteWorkProgram(id: string) {
  try {
    const { orgId, userId } = await requireActiveOrgEditor()
    const wp = await prisma.workProgram.findUnique({ where: { id } })
    if (!wp) return { success: false, message: "Program kerja tidak ditemukan." }
    await assertOwnedByActiveOrg(wp.organizationId, userId, orgId)
    await prisma.workProgram.delete({ where: { id } })
    revalidatePath("/dashboard/program-kerja")
    return { success: true, message: "Program kerja dihapus." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal menghapus program kerja." }
  }
}
