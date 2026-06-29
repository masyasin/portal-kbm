import Link from "next/link"
import { notFound } from "next/navigation"
import { getTenantBySubdomain, portalUrl } from "@/lib/tenant"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { Lock, ArrowLeft, ShieldCheck, Users, Megaphone } from "lucide-react"

/**
 * Ruang komunitas member-only. GATE ISOLASI (kritis):
 * - wajib login
 * - wajib keanggotaan berstatus APPROVED pada komunitas ini
 * Data ruang di-scope communityId sehingga komunitas lain tidak bisa diakses.
 */
export default async function OrgKomunitasRuangPage({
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

  // Gate 1: harus login
  if (!session?.user?.id) {
    return (
      <AccessGate
        title="Akses Terbatas"
        message="Anda harus masuk untuk mengakses ruang komunitas ini."
        actionHref={portalUrl("/login")}
        actionLabel="Masuk Portal KBM"
        backHref={`/komunitas/${community.slug}`}
      />
    )
  }

  // Gate 2: harus anggota APPROVED pada komunitas ini (scope communityId)
  const membership = await prisma.communityMember.findUnique({
    where: { userId_communityId: { userId: session.user.id, communityId: community.id } },
  })

  if (membership?.status !== "APPROVED") {
    const msg =
      membership?.status === "PENDING"
        ? "Pengajuan keanggotaan Anda masih menunggu persetujuan admin komunitas."
        : membership?.status === "REJECTED"
          ? "Pengajuan keanggotaan Anda ditolak. Anda tidak dapat mengakses ruang ini."
          : "Anda belum menjadi anggota komunitas ini. Ajukan bergabung terlebih dahulu."
    return (
      <AccessGate
        title="Khusus Anggota"
        message={msg}
        actionHref={`/komunitas/${community.slug}`}
        actionLabel="Lihat Detail Komunitas"
        backHref="/komunitas"
      />
    )
  }

  // ✅ Lolos gate — muat konten ruang yang di-scope ke komunitas ini
  const members = await prisma.communityMember.findMany({
    where: { communityId: community.id, status: "APPROVED" },
    include: { user: true },
    orderBy: { joinedAt: "asc" },
  })

  return (
    <main className="flex-1 container mx-auto px-4 max-w-4xl py-12 space-y-8">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
            <ShieldCheck className="h-3.5 w-3.5" /> Ruang Anggota
          </div>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight">
            {community.name}
          </h1>
        </div>
        <Link
          href={`/komunitas/${community.slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Detail Komunitas
        </Link>
      </div>

      {/* Pengumuman / dinding ruang */}
      <section className="glass-card gradient-border rounded-2xl p-6 shadow-sm">
        <h2 className="font-heading font-bold text-lg flex items-center gap-2 mb-3">
          <Megaphone className="h-5 w-5 text-primary" /> Papan Pengumuman
        </h2>
        <div className="text-center py-10 text-muted-foreground text-sm border border-dashed border-secondary/30 rounded-xl bg-secondary/5">
          Belum ada pengumuman dari admin komunitas.
        </div>
      </section>

      {/* Roster anggota */}
      <section className="glass-card gradient-border rounded-2xl p-6 shadow-sm">
        <h2 className="font-heading font-bold text-lg flex items-center gap-2 mb-4">
          <Users className="h-5 w-5 text-primary" /> Anggota ({members.length})
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {members.map((m) => (
            <div key={m.id} className="flex items-center gap-3 rounded-xl border border-border/40 p-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/15 to-secondary/15 text-primary flex items-center justify-center font-bold">
                {m.user.name[0]?.toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{m.user.name}</p>
                <p className="text-xs text-muted-foreground truncate">{m.user.nim || m.user.email}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

function AccessGate({
  title,
  message,
  actionHref,
  actionLabel,
  backHref,
}: {
  title: string
  message: string
  actionHref: string
  actionLabel: string
  backHref: string
}) {
  return (
    <main className="flex-1 container mx-auto px-4 max-w-lg py-20">
      <div className="glass-card gradient-border rounded-2xl p-10 text-center space-y-4">
        <div className="h-14 w-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto">
          <Lock className="h-7 w-7" />
        </div>
        <h1 className="font-heading text-xl font-extrabold">{title}</h1>
        <p className="text-muted-foreground text-sm">{message}</p>
        <div className="flex gap-3 justify-center pt-2">
          <Link
            href={backHref}
            className="h-10 px-5 inline-flex items-center justify-center rounded-md border border-input bg-background text-sm font-semibold transition-all hover:bg-muted"
          >
            Kembali
          </Link>
          <Link
            href={actionHref}
            className="h-10 px-5 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-semibold text-primary-foreground shadow hover:glow-primary transition-all"
          >
            {actionLabel}
          </Link>
        </div>
      </div>
    </main>
  )
}
