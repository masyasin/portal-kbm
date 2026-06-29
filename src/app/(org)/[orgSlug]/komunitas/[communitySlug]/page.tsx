import Link from "next/link"
import { notFound } from "next/navigation"
import { getTenantBySubdomain, portalUrl } from "@/lib/tenant"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { joinCommunity } from "@/server/actions/community"
import { Users, ArrowLeft, Plus, Clock, CheckCircle, ShieldCheck } from "lucide-react"

export default async function OrgKomunitasDetailPage({
  params,
}: {
  params: Promise<{ orgSlug: string; communitySlug: string }>
}) {
  const { orgSlug, communitySlug } = await params
  const org = await getTenantBySubdomain(orgSlug)
  if (!org) notFound()

  const community = await prisma.organization.findFirst({
    where: { slug: communitySlug, type: "KOMUNITAS", parentId: org.id, active: true },
  })
  if (!community) notFound()

  const session = await auth()
  const approvedCount = await prisma.communityMember.count({
    where: { communityId: community.id, status: "APPROVED" },
  })

  let status: string | undefined
  if (session?.user?.id) {
    const membership = await prisma.communityMember.findUnique({
      where: { userId_communityId: { userId: session.user.id, communityId: community.id } },
    })
    status = membership?.status
  }

  return (
    <main className="flex-1 container mx-auto px-4 max-w-3xl py-12">
      <Link
        href="/komunitas"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Komunitas
      </Link>

      <div className="glass-card gradient-border rounded-2xl p-8 shadow-md space-y-6">
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            {community.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={community.logo} alt={community.name} className="h-16 w-16 object-contain rounded-2xl" />
            ) : (
              <Users className="h-8 w-8" />
            )}
          </div>
          <div>
            <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight">{community.name}</h1>
            <p className="text-xs text-muted-foreground mt-1">
              Di bawah naungan <span className="font-semibold">{org.name}</span> ·{" "}
              <span className="inline-flex items-center gap-1">
                <Users className="h-3 w-3" /> {approvedCount} anggota
              </span>
            </p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
          {community.description || "Komunitas terbuka untuk mahasiswa Universitas Raharja."}
        </p>

        <div className="pt-2">
          {!session?.user ? (
            <Link
              href={portalUrl("/login")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-muted text-muted-foreground text-sm font-semibold hover:bg-muted/80 transition-colors"
            >
              Login untuk Bergabung
            </Link>
          ) : status === "APPROVED" ? (
            <Link
              href={`/komunitas/${community.slug}/ruang`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-bold text-primary-foreground shadow hover:glow-primary transition-all"
            >
              <ShieldCheck className="h-4 w-4" /> Masuk Ruang Anggota
            </Link>
          ) : status === "PENDING" ? (
            <span className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-500/20 text-sm font-semibold">
              <Clock className="h-4 w-4" /> Menunggu Persetujuan Admin
            </span>
          ) : status === "REJECTED" ? (
            <span className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-destructive/10 text-destructive text-sm font-semibold">
              Pengajuan Anda Ditolak
            </span>
          ) : (
            <form
              action={async () => {
                "use server"
                await joinCommunity(community.id)
              }}
            >
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 transition-all shadow-sm"
              >
                <Plus className="h-4 w-4" /> Ajukan Bergabung
              </button>
            </form>
          )}
        </div>

        <p className="flex items-center gap-1.5 text-xs text-muted-foreground border-t border-border/40 pt-4">
          <CheckCircle className="h-3.5 w-3.5 text-primary" />
          Ruang anggota hanya dapat diakses setelah pengajuan Anda disetujui admin komunitas.
        </p>
      </div>
    </main>
  )
}
