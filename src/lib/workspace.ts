import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"

/**
 * Mendapatkan ID organisasi aktif yang sedang dikelola berdasarkan cookie active_org_id.
 * Melakukan verifikasi keanggotaan pengguna demi keamanan (mencegah cookie spoofing).
 */
export async function getActiveOrgId(userId: string): Promise<string | null> {
  const cookieStore = await cookies()
  const activeOrgId = cookieStore.get("active_org_id")?.value
  
  if (activeOrgId) {
    // Verifikasi bahwa user adalah anggota di organisasi ini
    const membership = await prisma.membership.findFirst({
      where: {
        userId,
        orgId: activeOrgId
      }
    })
    
    if (membership) {
      return activeOrgId
    }
  }
  
  // Default: Ambil organisasi pertama di mana user terdaftar
  const defaultMembership = await prisma.membership.findFirst({
    where: { userId },
    select: { orgId: true }
  })
  
  return defaultMembership?.orgId || null
}
