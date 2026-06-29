"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { isRateLimited } from "@/lib/rate-limit"

/**
 * 🔒 MENYALURKAN SUARA (VOTE) — Transaksi Kritis (Anonim & Anti-Dobel)
 */
export async function castVote(electionId: string, candidateId: string) {
  const session = await auth()
  if (!session || !session.user) {
    return { success: false, message: "Anda harus masuk terlebih dahulu." }
  }

  const userId = (session.user as any).id
  const userNim = (session.user as any).nim

  if (!userId || !userNim) {
    return { success: false, message: "Data profil mahasiswa tidak lengkap." }
  }

  // Rate Limiting: Batasi 3 permintaan per menit untuk mencegah spam
  if (isRateLimited(`vote-${userId}`, 3, 60000)) {
    return { success: false, message: "Terlalu banyak permintaan voting. Silakan tunggu 1 menit." }
  }

  try {
    // 1. Dapatkan informasi Pemilu
    const election = await prisma.election.findUnique({
      where: { id: electionId },
    })

    if (!election) {
      return { success: false, message: "Pemilu tidak ditemukan." }
    }

    // Enforce waktu buka/tutup pemilu di server-side
    const now = new Date()
    if (now < election.opensAt) {
      return { success: false, message: "Pemilihan belum dibuka." }
    }
    if (now > election.closesAt) {
      return { success: false, message: "Pemilihan sudah ditutup." }
    }

    // 2. Cek DPT: Pastikan NIM user terdaftar di Buku Induk Mahasiswa (Student)
    const student = await prisma.student.findUnique({
      where: { nim: userNim }
    })

    if (!student || !student.active) {
      return { success: false, message: "Anda tidak terdaftar sebagai pemilih aktif di DPT." }
    }

    // 3. Cek Status Memilih: Pastikan user belum pernah memilih di pemilu ini
    const voterStatus = await prisma.voterStatus.findUnique({
      where: {
        electionId_voterId: {
          electionId,
          voterId: userId
        }
      }
    })

    if (voterStatus && voterStatus.hasVoted) {
      return { success: false, message: "Anda sudah menggunakan hak suara Anda dalam pemilu ini." }
    }

    // 4. 🔒 TRANSAKSI ATOMIK RAHASIA (Tabel VoterStatus & Ballot Terpisah Tanpa FK)
    await prisma.$transaction(async (tx) => {
      // a. Tandai bahwa pemilih ini sudah menggunakan hak suaranya
      await tx.voterStatus.upsert({
        where: {
          electionId_voterId: {
            electionId,
            voterId: userId
          }
        },
        update: {
          hasVoted: true,
          votedAt: new Date()
        },
        create: {
          electionId,
          voterId: userId,
          hasVoted: true,
          votedAt: new Date()
        }
      })

      // b. Catat pilihan surat suara (Ballot) secara terpisah & anonim (tanpa voterId/NIM)
      await tx.ballot.create({
        data: {
          electionId,
          candidateId,
          castAt: new Date()
        }
      })

      // c. Tulis log audit bahwa telah terjadi pencatatan suara
      await tx.auditLog.create({
        data: {
          actorId: "system",
          action: "VOTE_CAST",
          meta: {
            electionId,
            timestamp: new Date().toISOString()
          }
        }
      })
    })

    return {
      success: true,
      message: "Suara Anda berhasil dikirim! Terima kasih telah berpartisipasi."
    }
  } catch (error) {
    console.error("Critical voting transaction failure:", error)
    return {
      success: false,
      message: "Terjadi kesalahan sistem saat memproses hak suara Anda."
    }
  }
}
