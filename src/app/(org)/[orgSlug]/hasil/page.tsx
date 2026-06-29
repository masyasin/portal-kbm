import Link from "next/link"
import { notFound } from "next/navigation"
import { getTenantBySubdomain } from "@/lib/tenant"
import { prisma } from "@/lib/prisma"
import { BarChart3, Lock, Users2, CheckCircle } from "lucide-react"

export default async function KpuHasilPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>
}) {
  const { orgSlug } = await params
  const org = await getTenantBySubdomain(orgSlug)
  if (!org) notFound()
  if (org.type !== "KPU_MAHASISWA") notFound()

  const elections = await prisma.election.findMany({
    where: { organizerId: org.id },
    include: { candidates: true },
    orderBy: { opensAt: "desc" },
  })

  const now = new Date()

  // Hitung hasil HANYA untuk pemilu yang sudah tersegel-buka (server-enforced)
  const results = await Promise.all(
    elections.map(async (election) => {
      const isRevealed =
        election.status === "CLOSED" ||
        election.status === "ANNOUNCED" ||
        new Date(election.closesAt) < now

      if (!isRevealed) {
        return { election, isRevealed, tally: [], totalVotes: 0, dptCount: 0, votedCount: 0 }
      }

      const [grouped, dptCount, votedCount] = await Promise.all([
        prisma.ballot.groupBy({
          by: ["candidateId"],
          where: { electionId: election.id },
          _count: { id: true },
        }),
        prisma.voterStatus.count({ where: { electionId: election.id } }),
        prisma.voterStatus.count({ where: { electionId: election.id, hasVoted: true } }),
      ])

      const countMap = new Map(grouped.map((g) => [g.candidateId, g._count.id]))
      const totalVotes = grouped.reduce((s, g) => s + g._count.id, 0)

      const tally = election.candidates
        .map((c) => ({ id: c.id, name: c.name, count: countMap.get(c.id) || 0 }))
        .sort((a, b) => b.count - a.count)

      return { election, isRevealed, tally, totalVotes, dptCount, votedCount }
    })
  )

  return (
    <main className="flex-1">
      <section className="aurora-bg relative py-14 text-center max-w-4xl mx-auto px-4 space-y-4">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          <BarChart3 className="h-3.5 w-3.5" />
          Rekapitulasi Suara
        </div>
        <h1 className="font-heading text-3xl md:text-5xl font-extrabold tracking-tight leading-none">
          Hasil <span className="text-aurora">Pemira</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto font-medium">
          Hasil tersegel hingga waktu penutupan. Rekap ditampilkan otomatis setelah pemungutan ditutup.
        </p>
      </section>

      <div className="container mx-auto px-4 max-w-3xl pb-24 space-y-8">
        {elections.length === 0 ? (
          <div className="glass-card gradient-border text-center py-16 rounded-2xl max-w-md mx-auto">
            <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-heading font-bold text-lg">Belum Ada Pemilu</h3>
            <p className="text-muted-foreground text-xs mt-1">Belum ada pemilihan yang diselenggarakan.</p>
          </div>
        ) : (
          results.map(({ election, isRevealed, tally, totalVotes, dptCount, votedCount }) => (
            <div key={election.id} className="glass-card gradient-border rounded-2xl p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4 mb-4">
                <h2 className="font-heading text-lg font-extrabold">{election.title}</h2>
                <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {election.status}
                </span>
              </div>

              {!isRevealed ? (
                <div className="flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-50/50 dark:bg-amber-950/20 p-5 text-amber-700 dark:text-amber-400">
                  <Lock className="h-6 w-6 shrink-0" />
                  <div>
                    <p className="font-heading font-bold text-sm">Hasil Masih Tersegel</p>
                    <p className="text-xs mt-0.5">
                      Rekap akan terbuka otomatis pada{" "}
                      {new Date(election.closesAt).toLocaleString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      .
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <div className="rounded-xl border border-border/40 p-3 text-center">
                      <p className="text-2xl font-heading font-extrabold text-primary">{totalVotes}</p>
                      <p className="text-[11px] text-muted-foreground font-semibold flex items-center justify-center gap-1">
                        <CheckCircle className="h-3 w-3" /> Suara Masuk
                      </p>
                    </div>
                    <div className="rounded-xl border border-border/40 p-3 text-center">
                      <p className="text-2xl font-heading font-extrabold text-primary">
                        {dptCount > 0 ? Math.round((votedCount / dptCount) * 100) : 0}%
                      </p>
                      <p className="text-[11px] text-muted-foreground font-semibold flex items-center justify-center gap-1">
                        <Users2 className="h-3 w-3" /> Partisipasi ({votedCount}/{dptCount})
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {tally.map((t, idx) => {
                      const pct = totalVotes > 0 ? Math.round((t.count / totalVotes) * 100) : 0
                      return (
                        <div key={t.id}>
                          <div className="flex justify-between items-center text-sm mb-1">
                            <span className="font-semibold text-foreground">
                              {idx + 1}. {t.name}
                            </span>
                            <span className="font-bold text-muted-foreground">
                              {t.count} suara · {pct}%
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full ${idx === 0 ? "bg-gradient-to-r from-primary to-emerald-600" : "bg-secondary/60"}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          ))
        )}

        <div className="text-center">
          <Link
            href="/kandidat"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:gap-2.5 transition-all"
          >
            Lihat Daftar Kandidat
          </Link>
        </div>
      </div>
    </main>
  )
}
