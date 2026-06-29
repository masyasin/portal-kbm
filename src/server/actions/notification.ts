"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

export async function markNotificationRead(id: string) {
  const session = await auth()
  if (!session?.user) return { success: false, message: "Unauthorized" }
  const userId = (session.user as any).id
  try {
    // Pastikan hanya pemilik yang bisa menandai (scope userId)
    await prisma.notification.updateMany({
      where: { id, userId },
      data: { read: true },
    })
    revalidatePath("/dashboard/notifikasi")
    return { success: true }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal." }
  }
}

export async function markAllNotificationsRead() {
  const session = await auth()
  if (!session?.user) return { success: false, message: "Unauthorized" }
  const userId = (session.user as any).id
  try {
    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    })
    revalidatePath("/dashboard/notifikasi")
    return { success: true }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal." }
  }
}
