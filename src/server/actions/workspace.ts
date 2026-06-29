"use server"

import { cookies } from "next/headers"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

/**
 * Mengubah workspace aktif dengan menyimpan orgId ke cookie.
 */
export async function setActiveWorkspace(orgId: string) {
  const session = await auth()
  if (!session || !session.user) {
    return { success: false, message: "Unauthorized" }
  }

  const userId = (session.user as any).id

  try {
    // 1. Verifikasi keanggotaan pengguna di organisasi tersebut
    const membership = await prisma.membership.findFirst({
      where: {
        userId,
        orgId
      }
    })

    if (!membership) {
      return { success: false, message: "Akses ditolak: Anda bukan pengurus/anggota organisasi ini." }
    }

    // 2. Simpan orgId ke cookie active_org_id
    const cookieStore = await cookies()
    cookieStore.set("active_org_id", orgId, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30, // 30 hari
      sameSite: "lax"
    })

    return { success: true, message: "Workspace berhasil diubah." }
  } catch (error) {
    console.error("Set active workspace error:", error)
    return { success: false, message: "Gagal memproses pergantian workspace." }
  }
}
