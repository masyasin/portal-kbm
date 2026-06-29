"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { assertOrgOwnership, hasRole } from "@/lib/rbac"
import { OrgRole } from "@prisma/client"
import { revalidatePath } from "next/cache"

import { eventSchema } from "@/lib/validations/event"

/**
 * Membuat agenda/event kegiatan ormawa baru
 */
export async function createEvent(formData: FormData) {
  const session = await auth()
  if (!session || !session.user) {
    return { success: false, message: "Anda harus masuk terlebih dahulu." }
  }

  const userId = (session.user as any).id
  const title = formData.get("title") as string
  const description = formData.get("description") as string
  const dateString = formData.get("date") as string
  const location = formData.get("location") as string
  const organizationId = formData.get("organizationId") as string

  const validation = eventSchema.safeParse({ title, description, date: dateString, location, organizationId })
  if (!validation.success) {
    return { success: false, message: validation.error.issues[0].message }
  }

  try {
    // Pastikan user adalah pengurus organisasi
    await assertOrgOwnership(userId, organizationId)

    const event = await prisma.event.create({
      data: {
        title,
        description,
        date: new Date(dateString),
        location,
        organizationId,
      }
    })

    revalidatePath("/dashboard/agenda")
    revalidatePath(`/subdomain-render-path-placeholder`) // revalidate path subdomain

    return {
      success: true,
      message: "Agenda kegiatan berhasil dipublikasikan!",
      event
    }
  } catch (error: any) {
    console.error("Create event error:", error)
    return { success: false, message: error.message || "Gagal membuat agenda." }
  }
}

/**
 * Menghapus agenda/event
 */
export async function deleteEvent(eventId: string) {
  const session = await auth()
  if (!session || !session.user) {
    return { success: false, message: "Unauthorized" }
  }

  const userId = (session.user as any).id

  try {
    const event = await prisma.event.findUnique({
      where: { id: eventId }
    })

    if (!event) {
      return { success: false, message: "Agenda tidak ditemukan." }
    }

    // Pastikan user memiliki wewenang admin di organisasi
    const isAdmin = await hasRole(userId, [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN, OrgRole.ORG_EDITOR], event.organizationId)
    if (!isAdmin) {
      return { success: false, message: "Akses ditolak: Anda tidak memiliki wewenang untuk menghapus agenda ini." }
    }

    await prisma.event.delete({
      where: { id: eventId }
    })

    revalidatePath("/dashboard/agenda")
    return { success: true, message: "Agenda kegiatan berhasil dihapus." }
  } catch (error) {
    console.error("Delete event error:", error)
    return { success: false, message: "Gagal menghapus agenda." }
  }
}
