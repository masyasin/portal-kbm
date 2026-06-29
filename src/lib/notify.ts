import { prisma } from "@/lib/prisma"

/**
 * Helper server-only untuk membuat notifikasi in-app.
 * BUKAN server action (tidak boleh dipanggil dari klien) — dipanggil dari
 * dalam server action lain (post, community, dll.) sebagai efek samping.
 */
export async function notifyUsers(
  userIds: string[],
  payload: { title: string; body?: string; link?: string; type?: string }
) {
  const unique = Array.from(new Set(userIds)).filter(Boolean)
  if (unique.length === 0) return
  try {
    await prisma.notification.createMany({
      data: unique.map((userId) => ({
        userId,
        title: payload.title,
        body: payload.body ?? null,
        link: payload.link ?? null,
        type: payload.type ?? "INFO",
      })),
    })
  } catch (error) {
    // Notifikasi best-effort: jangan gagalkan aksi utama.
    console.error("notifyUsers error:", error)
  }
}
