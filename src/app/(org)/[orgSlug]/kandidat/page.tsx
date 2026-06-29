import Link from "next/link"
import { notFound } from "next/navigation"
import { getTenantBySubdomain, safeUrl, portalUrl } from "@/lib/tenant"
import { prisma } from "@/lib/prisma"
import { Users2, Vote, BarChart3 } from "lucide-react"

export default async function KpuKandidatPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>
}) {
  const { orgSlug } = await params
  const org = await getTenantBySubdomain(orgSlug)
  if (!org) notFound()
  // Halaman ini khusus penyelenggara Pemira (KPU)
  if (org.type !== "KPU_MAHASISWA") notFound()

  const elections = await prisma.election.findMany({
    where: { organizerId: org.id },
    include: { candidates: true },
    orderBy: { opensAt: "desc" },
  })

  const hasAny = elections.some((e) => e.candidates.length > 0)

  return (
    <main className="flex-1">
      <section className="aurora-bg relative py-14 text-center max-w-4xl mx-auto px-4 space-y-4">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          <Users2 className="h-3.5 w-3.5" />
          Daftar Kandidat
        </div>
        <h1 className="font-heading text-3xl md:text-5xl font-extrabold tracking-tight leading-none">
          Kandidat <span className="text-aurora">Pemira</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto font-medium">
          Kenali para kandidat sebelum menyalurkan suara Anda secara rahasia.
        </p>
        <div className="flex justify-center gap-3 pt-1">
          <Link
            href={portalUrl("/pemilu")}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-xs font-bold text-primary-foreground shadow hover:glow-primary transition-all"
          >
            <Vote className="h-3.5 w-3.5" /> Masuk Bilik Suara
          </Link>
          <Link
            href="/hasil"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-input bg-background text-xs font-bold hover:bg-muted transition-all"
          >
            <BarChart3 className="h-3.5 w-3.5" /> Lihat Hasil
          </Link>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-5xl pb-24 space-y-12">
        {!hasAny ? (
          <div className="glass-card gradient-border text-center py-16 rounded-2xl max-w-md mx-auto">
            <Users2 className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-heading font-bold text-lg">Belum Ada Kandidat</h3>
            <p className="text-muted-foreground text-xs mt-1">Belum ada kandidat yang ditetapkan KPU.</p>
          </div>
        ) : (
          elections
            .filter((e) => e.candidates.length > 0)
            .map((election) => (
              <div key={election.id} className="space-y-5">
                <h2 className="font-heading text-xl font-extrabold border-l-4 border-secondary pl-3">{election.title}</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {election.candidates.map((c, idx) => {
                    const photo = safeUrl(c.photo)
                    return (
                      <Link
                        key={c.id}
                        href={`/kandidat/${c.id}`}
                        className="group glass-card gradient-border rounded-2xl p-6 text-center flex flex-col items-center hover:-translate-y-1 hover:glow-primary transition-all duration-300"
                      >
                        <div className="h-24 w-24 rounded-2xl overflow-hidden bg-gradient-to-br from-primary/15 to-secondary/15 text-primary flex items-center justify-center font-bold text-3xl mb-4">
                          {photo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={photo} alt={c.name} className="h-24 w-24 object-cover" />
                          ) : (
                            idx + 1
                          )}
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-secondary-foreground">
                          Nomor Urut {idx + 1}
                        </span>
                        <h3 className="font-heading font-extrabold text-lg text-foreground mt-1 group-hover:text-primary transition-colors">
                          {c.name}
                        </h3>
                        {c.vision && (
                          <p className="text-xs text-muted-foreground mt-2 line-clamp-3">{c.vision}</p>
                        )}
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))
        )}
      </div>
    </main>
  )
}
