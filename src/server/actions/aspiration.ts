"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { isRateLimited } from "@/lib/rate-limit"
import { aspirationSchema } from "@/lib/validations/aspiration"
import { revalidatePath } from "next/cache"

export async function submitAspiration(formData: FormData) {
  const session = await auth()
  if (!session || !session.user) {
    return { success: false, message: "Anda harus masuk terlebih dahulu." }
  }

  const userId = (session.user as any).id
  const subject = formData.get("subject") as string
  const content = formData.get("content") as string
  const organizationId = formData.get("organizationId") as string
  const isAnonymous = formData.get("isAnonymous") === "true"

  const validation = aspirationSchema.safeParse({ subject, content, organizationId, isAnonymous })
  if (!validation.success) {
    return { success: false, message: validation.error.issues[0].message }
  }

  // Rate Limiting: Batasi 5 pengiriman aspirasi per menit untuk mencegah spam
  if (isRateLimited(`aspiration-${userId}`, 5, 60000)) {
    return { success: false, message: "Terlalu banyak mengirimkan aspirasi. Silakan tunggu 1 menit." }
  }

  try {
    await prisma.aspiration.create({
      data: {
        subject,
        content,
        isAnonymous,
        organizationId,
        userId: isAnonymous ? null : userId
      }
    })

    revalidatePath("/aspirasi")
    return { success: true, message: "Aspirasi Anda berhasil dikirim secara aman!" }
  } catch (error: any) {
    console.error("Submit aspiration error:", error)
    return { success: false, message: error.message || "Gagal mengirimkan aspirasi." }
  }
}
