import { notFound } from "next/navigation"
import { getTenantBySubdomain } from "@/lib/tenant"
import { prisma } from "@/lib/prisma"
import { formatRupiah } from "@/lib/budget-format"
import { Landmark, CheckCircle2 } from "lucide-react"

export default async function OrgAnggaranPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>
}) {
  const { orgSlug } = await params
  const org = await getTenantBySubdomain(orgSlug)
  if (!org) notFound()

  // Transparansi: hanya anggaran yang sudah DISAHKAN yang tampil publik (KONSEP 4.6)
  const budgets = await prisma.budget.findMany({
    where: { organizationId: org.id, status: "DISAHKAN" },
    include: { items: true, ratifier: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
  })

  return (
    <main className="flex-1">
      <section className="aurora-bg relative py-14 text-center max-w-4xl mx-auto px-4 space-y-4">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          <Landmark className="h-3.5 w-3.5" />
          Transparansi Anggaran
        </div>
        <h1 className="font-heading text-3xl md:text-5xl font-extrabold tracking-tight leading-none">
          Anggaran <span className="text-aurora">{org.name}</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto font-medium">
          Rencana Anggaran Belanja yang telah disahkan Dewan Mahasiswa sebagai bentuk transparansi.
        </p>
      </section>

      <div className="container mx-auto px-4 max-w-3xl pb-24 space-y-6">
        {budgets.length === 0 ? (
          <div className="glass-card gradient-border text-center py-16 rounded-2xl max-w-md mx-auto">
            <Landmark className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-heading font-bold text-lg">Belum Ada Anggaran Disahkan</h3>
            <p className="text-muted-foreground text-xs mt-1">Belum ada RAB yang disahkan untuk dipublikasikan.</p>
          </div>
        ) : (
          budgets.map((b) => (
            <div key={b.id} className="glass-card gradient-border rounded-2xl p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-heading font-extrabold text-lg">{b.title}</h2>
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    Disahkan {b.ratifier.name}{b.period ? ` · Periode ${b.period}` : ""}
                  </p>
                </div>
                <span className="text-lg font-heading font-extrabold text-primary shrink-0">{formatRupiah(b.totalAmount)}</span>
              </div>
              <div className="mt-4 border-t border-border/40 pt-3 space-y-1 text-sm">
                {b.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-muted-foreground">
                    <span>{it.name} ({it.qty}×{formatRupiah(it.unitPrice)})</span>
                    <span className="font-semibold text-foreground">{formatRupiah(it.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  )
}
