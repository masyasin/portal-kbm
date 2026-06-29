import Link from "next/link"
import { notFound } from "next/navigation"
import { getTenantBySubdomain, safeUrl, portalUrl } from "@/lib/tenant"
import { prisma } from "@/lib/prisma"
import { ArrowLeft, Vote } from "lucide-react"

export default async function KpuKandidatDetailPage({
  params,
}: {
  params: Promise<{ orgSlug: string; id: string }>
}) {
  const { orgSlug, id } = await params
  const org = await getTenantBySubdomain(orgSlug)
  if (!org) notFound()
  if (org.type !== "KPU_MAHASISWA") notFound()

  const candidate = await prisma.candidate.findUnique({
    where: { id },
    include: { election: true },
  })

  // Pastikan kandidat memang milik pemilu yang diselenggarakan KPU ini (isolasi tenant)
  if (!candidate || candidate.election.organizerId !== org.id) notFound()

  const photo = safeUrl(candidate.photo)

  return (
    <main className="flex-1 container mx-auto px-4 max-w-3xl py-12">
      <Link
        href="/kandidat"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Kandidat
      </Link>

      <div className="glass-card gradient-border rounded-2xl p-8 shadow-md">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="h-32 w-32 shrink-0 rounded-2xl overflow-hidden bg-gradient-to-br from-primary/15 to-secondary/15 text-primary flex items-center justify-center font-bold text-4xl">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt={candidate.name} className="h-32 w-32 object-cover" />
            ) : (
              candidate.name[0]?.toUpperCase()
            )}
          </div>
          <div className="text-center sm:text-left">
            <span className="text-[10px] font-bold uppercase tracking-wider text-secondary-foreground bg-secondary/10 border border-secondary/30 px-2.5 py-1 rounded-full">
              {candidate.election.title}
            </span>
            <h1 className="font-heading text-3xl font-extrabold tracking-tight mt-3">{candidate.name}</h1>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <h2 className="font-heading text-lg font-bold border-l-4 border-secondary pl-3">Visi &amp; Misi</h2>
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
            {candidate.vision || "Kandidat belum menambahkan visi & misi."}
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-border/40">
          <Link
            href={portalUrl("/pemilu")}
            className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-bold text-primary-foreground shadow hover:glow-primary transition-all"
          >
            <Vote className="h-4 w-4" /> Salurkan Suara di Bilik Suara
          </Link>
        </div>
      </div>
    </main>
  )
}
