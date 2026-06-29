"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { hasRole, requireRole } from "@/lib/rbac"
import { OrgRole, OrgType, ElectionStatus } from "@prisma/client"
import { revalidatePath } from "next/cache"

import { electionSchema, candidateSchema } from "@/lib/validations/election"

/**
 * Membuat Pemilu Baru (Khusus KPU Admin)
 */
export async function createElection(formData: FormData) {
  const session = await auth()
  if (!session || !session.user) {
    return { success: false, message: "Unauthorized" }
  }

  const userId = (session.user as any).id
  const title = formData.get("title") as string
  const scopeType = formData.get("scopeType") as OrgType
  const opensAtStr = formData.get("opensAt") as string
  const closesAtStr = formData.get("closesAt") as string
  const organizerId = formData.get("organizerId") as string

  const validation = electionSchema.safeParse({ title, scopeType, opensAt: opensAtStr, closesAt: closesAtStr, organizerId })
  if (!validation.success) {
    return { success: false, message: validation.error.issues[0].message }
  }

  try {
    // Verifikasi user memiliki peran admin di KPU Mahasiswa
    await requireRole(userId, [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN, OrgRole.ORG_EDITOR], organizerId)

    const election = await prisma.election.create({
      data: {
        title,
        scopeType,
        opensAt: new Date(opensAtStr),
        closesAt: new Date(closesAtStr),
        status: ElectionStatus.DRAFT,
        organizerId,
      }
    })

    // Log Audit Aksi KPU
    await prisma.auditLog.create({
      data: {
        actorId: userId,
        action: "ELECTION_CREATE",
        meta: { electionId: election.id, title: election.title }
      }
    })

    revalidatePath("/dashboard/pemilu")
    return { success: true, message: "Pemilihan baru berhasil dibuat sebagai Draf!", election }
  } catch (error: any) {
    console.error("Create election error:", error)
    return { success: false, message: error.message || "Gagal membuat pemilihan." }
  }
}

/**
 * Menambahkan Kandidat Baru ke Pemilu
 */
export async function createCandidate(formData: FormData) {
  const session = await auth()
  if (!session || !session.user) {
    return { success: false, message: "Unauthorized" }
  }

  const userId = (session.user as any).id
  const electionId = formData.get("electionId") as string
  const name = formData.get("name") as string
  const vision = formData.get("vision") as string || null
  const photo = formData.get("photo") as string || null

  const validation = candidateSchema.safeParse({ electionId, name, vision, photo })
  if (!validation.success) {
    return { success: false, message: validation.error.issues[0].message }
  }

  try {
    const election = await prisma.election.findUnique({
      where: { id: electionId }
    })

    if (!election) {
      return { success: false, message: "Pemilihan tidak ditemukan." }
    }

    // Verifikasi user memiliki peran admin di KPU Mahasiswa pengelola pemilu ini
    await requireRole(userId, [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN, OrgRole.ORG_EDITOR], election.organizerId)

    const candidate = await prisma.candidate.create({
      data: {
        electionId,
        name,
        vision,
        photo
      }
    })

    // Log Audit Aksi KPU
    await prisma.auditLog.create({
      data: {
        actorId: userId,
        action: "CANDIDATE_CREATE",
        meta: { candidateId: candidate.id, electionId: candidate.electionId, name: candidate.name }
      }
    })

    revalidatePath("/dashboard/pemilu")
    return { success: true, message: "Kandidat berhasil ditambahkan!", candidate }
  } catch (error: any) {
    console.error("Create candidate error:", error)
    return { success: false, message: error.message || "Gagal menambahkan kandidat." }
  }
}

/**
 * Mengubah Status Pemilu (DRAFT, SCHEDULED, OPEN, CLOSED, ANNOUNCED)
 */
export async function updateElectionStatus(electionId: string, status: ElectionStatus) {
  const session = await auth()
  if (!session || !session.user) {
    return { success: false, message: "Unauthorized" }
  }

  const userId = (session.user as any).id

  try {
    const election = await prisma.election.findUnique({
      where: { id: electionId }
    })

    if (!election) {
      return { success: false, message: "Pemilihan tidak ditemukan." }
    }

    // Verifikasi peran admin di KPU Mahasiswa pengelola
    await requireRole(userId, [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN], election.organizerId)

    const updated = await prisma.election.update({
      where: { id: electionId },
      data: { status }
    })

    // Log Audit Aksi KPU
    await prisma.auditLog.create({
      data: {
        actorId: userId,
        action: "ELECTION_STATUS_UPDATE",
        meta: { electionId: election.id, status }
      }
    })

    revalidatePath("/dashboard/pemilu")
    return { success: true, message: `Status pemilu berhasil diubah menjadi ${status}.`, election: updated }
  } catch (error: any) {
    console.error("Update election status error:", error)
    return { success: false, message: error.message || "Gagal mengubah status pemilu." }
  }
}
