import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import PemiluClient from "@/app/dashboard/pemilu/pemilu-client"
import { ShieldCheck, Vote } from "lucide-react"
import PortalNavbar from "../navbar"
import PortalFooter from "../footer"
import { redirect } from "next/navigation"

export default async function PublicPemiluPage() {
  const session = await auth()
  
  if (!session || !session.user) {
    redirect("/login?callbackUrl=/pemilu")
  }

  const userId = (session.user as any).id
  const userNim = (session.user as any).nim

  const elections = await prisma.election.findMany({
    include: {
      candidates: true
    },
    orderBy: {
      opensAt: "asc"
    }
  })

  const voterStatuses = await prisma.voterStatus.findMany({
    where: {
      voterId: userId
    }
  })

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

  const student = await prisma.student.findUnique({
    where: { nim: userNim }
  })
  const isRegisteredDPT = student?.active || false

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
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-primary/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-40 left-1/4 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-80 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-20 right-1/3 w-80 h-80 rounded-full bg-secondary/5 blur-3xl pointer-events-none -z-10" />

      {/* Shared Portal Navbar */}
      <PortalNavbar />

      {/* Hero */}
      <section className="aurora-bg relative py-20 text-center max-w-4xl mx-auto px-4 space-y-6">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm animate-pulse">
          <Vote className="h-4 w-4" />
          E-Voting Pemira
        </div>
        <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-none">
          Bilik <span className="text-aurora">Suara</span> KBM
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg leading-relaxed max-w-2xl mx-auto font-medium">
          Salurkan suara Anda secara rahasia dan aman pada Pemilihan Raya mahasiswa (Pemira) Universitas Raharja.
        </p>
      </section>

      {/* Main bilik suara */}
      <main className="flex-1 pb-32 container mx-auto px-4 max-w-4xl space-y-6">
        {!isRegisteredDPT && (
          <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-5 text-sm text-destructive flex items-start gap-3 shadow-md">
            <ShieldCheck className="h-6 w-6 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-heading font-extrabold text-base">NIM Anda Tidak Terdaftar Sebagai DPT Aktif</h4>
              <p className="mt-1 text-xs text-destructive/80 font-medium">
                Maaf, Anda tidak dapat memberikan suara karena NIM Anda ({userNim}) tidak terdaftar aktif di Buku Induk Mahasiswa. Silakan hubungi panitia KPU Mahasiswa untuk pengaduan.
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
      </main>

      <PortalFooter />
    </div>
  )
}
