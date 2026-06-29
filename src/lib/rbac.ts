import { prisma } from "@/lib/prisma"
import { OrgRole } from "@prisma/client"

/**
 * Memverifikasi apakah user memiliki salah satu peran yang diizinkan secara global atau dalam organisasi.
 */
export async function hasRole(userId: string, allowedRoles: OrgRole[], orgId?: string): Promise<boolean> {
  // 1. Cari user di DB
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { memberships: true }
  })

  if (!user || user.status !== "ACTIVE") {
    return false
  }

  // 2. Jika ada membership dengan role SUPER_ADMIN, otomatis diizinkan untuk semua hal
  const isSuperAdmin = user.memberships.some(m => m.role === OrgRole.SUPER_ADMIN)
  if (isSuperAdmin) {
    return true
  }

  // 3. Jika orgId ditentukan, periksa role spesifik pada organisasi tersebut
  if (orgId) {
    return user.memberships.some(
      m => m.orgId === orgId && allowedRoles.includes(m.role)
    )
  }

  // 4. Jika orgId tidak ditentukan, periksa apakah user memiliki salah satu dari allowedRoles di organisasi mana pun
  return user.memberships.some(m => allowedRoles.includes(m.role))
}

/**
 * Mengharuskan user memiliki role tertentu. Lempar error jika tidak terpenuhi.
 */
export async function requireRole(userId: string, allowedRoles: OrgRole[], orgId?: string): Promise<void> {
  const authorized = await hasRole(userId, allowedRoles, orgId)
  if (!authorized) {
    throw new Error("Akses ditolak: Anda tidak memiliki wewenang untuk melakukan aksi ini.")
  }
}

/**
 * Memastikan kepemilikan/asosiasi user dengan organisasi tertentu.
 * Digunakan untuk isolasi tenant di level Server Action/API.
 */
export async function assertOrgOwnership(userId: string, orgId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { memberships: true }
  })

  if (!user || user.status !== "ACTIVE") {
    throw new Error("Akses ditolak: Pengguna tidak aktif atau tidak ditemukan.")
  }

  // Super Admin dilewati
  const isSuperAdmin = user.memberships.some(m => m.role === OrgRole.SUPER_ADMIN)
  if (isSuperAdmin) {
    return
  }

  // Cek apakah user terdaftar sebagai pengurus/member di orgId ini
  const isMemberOfOrg = user.memberships.some(m => m.orgId === orgId)
  if (!isMemberOfOrg) {
    throw new Error("Akses ditolak: Anda tidak terdaftar dalam organisasi ini.")
  }
}
