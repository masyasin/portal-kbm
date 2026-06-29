"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { notifyUsers } from "@/lib/notify"
import { requireRole } from "@/lib/rbac"
import { OrgRole } from "@prisma/client"

export async function joinCommunity(communityId: string) {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: "Harap login untuk bergabung ke komunitas" }
  }

  try {
    const existingMember = await prisma.communityMember.findUnique({
      where: {
        userId_communityId: {
          userId: session.user.id,
          communityId
        }
      }
    })

    if (existingMember) {
      return { error: "Anda sudah bergabung atau sedang dalam status pending" }
    }

    const member = await prisma.communityMember.create({
      data: {
        userId: session.user.id,
        communityId,
        status: "PENDING"
      }
    })

    // Notifikasi ke admin komunitas
    const admins = await prisma.membership.findMany({
      where: { orgId: communityId, role: { in: [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN] } },
      select: { userId: true },
    })
    await notifyUsers(
      admins.map((a) => a.userId),
      {
        title: "Pengajuan bergabung komunitas baru",
        body: `${session.user.name || "Seorang mahasiswa"} mengajukan untuk bergabung.`,
        link: "/dashboard/komunitas",
        type: "COMMUNITY",
      }
    )

    revalidatePath("/komunitas")
    revalidatePath(`/komunitas/${communityId}`)

    return {
      success: true,
      message: "Berhasil mendaftar. Menunggu persetujuan admin komunitas.",
      member
    }
  } catch (error: any) {
    console.error("Error joining community:", error)
    return { error: "Terjadi kesalahan saat mendaftar" }
  }
}

/** Admin komunitas: setujui / tolak pengajuan anggota. */
export async function reviewCommunityMember(memberId: string, action: "APPROVE" | "REJECT") {
  const session = await auth()
  if (!session?.user?.id) return { success: false, message: "Unauthorized" }
  const userId = session.user.id

  try {
    const member = await prisma.communityMember.findUnique({
      where: { id: memberId },
      include: { user: { select: { name: true } }, community: { select: { name: true } } },
    })
    if (!member) return { success: false, message: "Pengajuan tidak ditemukan." }

    // RBAC: hanya admin komunitas yang bersangkutan
    await requireRole(userId, [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN], member.communityId)

    if (member.status !== "PENDING") {
      return { success: false, message: "Pengajuan ini sudah diproses." }
    }

    const status = action === "APPROVE" ? "APPROVED" : "REJECTED"
    await prisma.communityMember.update({
      where: { id: memberId },
      data: { status, joinedAt: action === "APPROVE" ? new Date() : null },
    })

    // Notifikasi ke pemohon
    await notifyUsers([member.userId], {
      title: action === "APPROVE" ? "Pengajuan komunitas disetujui" : "Pengajuan komunitas ditolak",
      body:
        action === "APPROVE"
          ? `Anda kini anggota "${member.community.name}". Ruang anggota sudah bisa diakses.`
          : `Pengajuan Anda untuk "${member.community.name}" ditolak.`,
      link: "/komunitas/saya",
      type: "COMMUNITY",
    })

    revalidatePath("/dashboard/komunitas")
    return { success: true, message: action === "APPROVE" ? "Anggota disetujui." : "Pengajuan ditolak." }
  } catch (error: any) {
    console.error("Review community member error:", error)
    return { success: false, message: error.message || "Gagal memproses pengajuan." }
  }
}

export async function getMyCommunities() {
  const session = await auth()
  if (!session?.user?.id) return []

  try {
    const communities = await prisma.communityMember.findMany({
      where: {
        userId: session.user.id
      },
      include: {
        community: true
      },
      orderBy: {
        createdAt: "desc"
      }
    })
    
    return communities
  } catch (error) {
    console.error("Error fetching my communities:", error)
    return []
  }
}
