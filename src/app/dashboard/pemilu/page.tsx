import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
// @ts-ignore — file exists; IDE path resolution false positive with pnpm/Turbopack
import PemiluClient from "./pemilu-client"
import { ShieldCheck, Vote } from "lucide-react"

export default async function PemiluPage() {
  const session = await auth()
  if (!session || !session.user) return null

  const userId = (session.user as any).id
  const userNim = (session.user as any).nim

  // 1. Ambil daftar pemilu beserta kandidatnya
  const elections = await prisma.election.findMany({
    include: {
      candidates: true
    },
    orderBy: {
      opensAt: "asc"
    }
  })

  // 2. Ambil status memilih untuk user ini di setiap pemilu
  const voterStatuses = await prisma.voterStatus.findMany({
    where: {
      voterId: userId
    }
  })

  // 3. Ambil data perolehan suara (turnout/rekap) untuk pemilu closed/selesai
  const now = new Date()
  const resultsData: Record<string, { candidateId: string; count: number }[]> = {}

  for (const election of elections) {
    if (election.status === "CLOSED" || election.closesAt < now) {
      const ballots = await prisma.ballot.groupBy({
        by: ["candidateId"],
        where: { electionId: election.id },
        _count: {
          id: true
        }
      })
      resultsData[election.id] = ballots.map((b: any) => ({
        candidateId: b.candidateId,
        count: b._count.id
      }))
    }
  }

  // 4. Cek DPT Buku Induk Mahasiswa
  const student = await prisma.student.findUnique({
    where: { nim: userNim }
  })
  const isRegisteredDPT = student?.active || false

  // 5. Cek wewenang peran admin/editor di organisasi KPU Mahasiswa (slug: "kpu")
  const memberships = await prisma.membership.findMany({
    where: { userId },
    include: { org: true }
  })

  const kpuMembership = memberships.find(
    (m: any) => m.org.slug === "kpu" && ["SUPER_ADMIN", "ORG_ADMIN", "ORG_EDITOR"].includes(m.role)
  )
  const isKPUAdmin = !!kpuMembership
  const kpuOrgId = kpuMembership?.orgId || null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <Vote className="h-7 w-7 text-primary" />
          <span className="text-aurora">Pemilihan</span> Raya Kemahasiswaan
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Salurkan hak suara Anda secara rahasia, atau kelola pemilihan raya sebagai panitia KPU Mahasiswa.
        </p>
      </div>

      {!isRegisteredDPT && (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold">NIM Anda Tidak Terdaftar Sebagai DPT Aktif</h4>
            <p className="mt-1 text-xs text-destructive/80">
              Maaf, Anda tidak dapat memberikan suara karena NIM Anda ({userNim}) tidak terdaftar aktif di Buku Induk Mahasiswa. Silakan hubungi panitia KPU.
            </p>
          </div>
        </div>
      )}

      <PemiluClient 
        elections={elections} 
        voterStatuses={voterStatuses}
        resultsData={resultsData}
        isRegisteredDPT={isRegisteredDPT}
        isKPUAdmin={isKPUAdmin}
        kpuOrgId={kpuOrgId}
      />
    </div>
  )
}
