import PortalNavbar from "../navbar"
import PortalFooter from "../footer"
import { prisma } from "@/lib/prisma"
import { Target, Wallet, CalendarRange, Building2 } from "lucide-react"

export const metadata = {
  title: "Program Kerja | KBM Universitas Raharja",
  description: "Transparansi program kerja organisasi kemahasiswaan Universitas Raharja.",
}

const STATUS_META: Record<string, { label: string; cls: string }> = {
  PLANNED: { label: "Direncanakan", cls: "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400" },
  ONGOING: { label: "Berjalan", cls: "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400" },
  DONE: { label: "Selesai", cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400" },
  CANCELLED: { label: "Dibatalkan", cls: "bg-destructive/10 text-destructive" },
}

export default async function PublicProgramKerjaPage() {
  const programs = await prisma.workProgram.findMany({
    include: { organization: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  })

  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-primary/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-40 left-1/4 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none -z-10" />

      <PortalNavbar />

      <section className="aurora-bg relative py-20 text-center max-w-4xl mx-auto px-4 space-y-6">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          <Target className="h-3.5 w-3.5" />
          Transparansi Organisasi
        </div>
        <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-none">
          Program <span className="text-aurora">Kerja</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg leading-relaxed max-w-2xl mx-auto font-medium">
          Pantau program kerja dan status pelaksanaannya dari seluruh organisasi kemahasiswaan Universitas Raharja.
        </p>
      </section>

      <main className="flex-1 pb-32 container mx-auto px-4 max-w-4xl">
        {programs.length === 0 ? (
          <div className="glass-card gradient-border text-center py-20 rounded-2xl max-w-md mx-auto">
            <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-heading font-bold text-lg">Belum Ada Program Kerja</h3>
            <p className="text-muted-foreground text-xs mt-1">Belum ada program kerja yang dipublikasikan organisasi.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {programs.map((p) => {
              const meta = STATUS_META[p.status] || STATUS_META.PLANNED
              return (
                <div key={p.id} className="glass-card gradient-border rounded-2xl p-6 shadow-sm hover:-translate-y-0.5 hover:glow-primary transition-all duration-300">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-heading font-extrabold text-lg text-foreground leading-snug">{p.title}</h3>
                    <span className={`shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${meta.cls}`}>
                      {meta.label}
                    </span>
                  </div>
                  {p.description && (
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed whitespace-pre-line line-clamp-3">{p.description}</p>
                  )}
                  <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-4 text-xs text-muted-foreground font-semibold">
                    <span className="flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-primary" /> {p.organization.name}
                    </span>
                    {p.period && (
                      <span className="flex items-center gap-1.5">
                        <CalendarRange className="h-3.5 w-3.5 text-primary" /> {p.period}
                      </span>
                    )}
                    {p.budget && (
                      <span className="flex items-center gap-1.5">
                        <Wallet className="h-3.5 w-3.5 text-primary" /> {p.budget}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      <PortalFooter />
    </div>
  )
}
