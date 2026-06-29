import Link from "next/link"
import { notFound } from "next/navigation"
import { getTenantBySubdomain } from "@/lib/tenant"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { joinCommunity } from "@/server/actions/community"
import { portalUrl } from "@/lib/tenant"
import { Users, MessageSquare, Plus, Clock, CheckCircle } from "lucide-react"

export default async function OrgKomunitasPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>
}) {
  const { orgSlug } = await params
  const org = await getTenantBySubdomain(orgSlug)
  if (!org) notFound()

  const session = await auth()

  // Komunitas di bawah naungan org ini
  const communities = await prisma.organization.findMany({
    where: { type: "KOMUNITAS", parentId: org.id, active: true },
    orderBy: { name: "asc" },
  })

  // Status keanggotaan user (jika login)
  const myMemberships: Record<string, string> = {}
  if (session?.user?.id) {
    const memberships = await prisma.communityMember.findMany({
      where: { userId: session.user.id },
    })
    memberships.forEach((m) => {
      myMemberships[m.communityId] = m.status
    })
  }

  return (
    <main className="flex-1">
      <section className="aurora-bg relative py-14 text-center max-w-4xl mx-auto px-4 space-y-4">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          <Users className="h-3.5 w-3.5" />
          Ruang Kolaborasi
        </div>
        <h1 className="font-heading text-3xl md:text-5xl font-extrabold tracking-tight leading-none">
          Komunitas <span className="text-aurora">{org.name}</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto font-medium">
          Bergabunglah dengan komunitas di bawah naungan {org.name} untuk mengakses ruang anggota.
        </p>
      </section>

      <div className="container mx-auto px-4 max-w-5xl pb-24">
        {communities.length === 0 ? (
          <div className="glass-card gradient-border rounded-2xl p-12 text-center shadow-sm space-y-4 max-w-lg mx-auto">
            <MessageSquare className="h-12 w-12 text-muted-foreground/50 mx-auto" />
            <p className="text-muted-foreground font-medium">Belum ada komunitas di bawah organisasi ini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {communities.map((community) => {
              const status = myMemberships[community.id]
              return (
                <div
                  key={community.id}
                  className="glass-card gradient-border rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:glow-primary transition-all duration-300 group flex flex-col h-full"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      {community.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={community.logo} alt={community.name} className="h-12 w-12 object-contain rounded-xl" />
                      ) : (
                        <Users className="h-6 w-6" />
                      )}
                    </div>
                    <h3 className="font-heading font-bold text-lg leading-tight group-hover:text-primary transition-colors">
                      {community.name}
                    </h3>
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1">
                    {community.description || "Komunitas terbuka untuk mahasiswa Universitas Raharja."}
                  </p>

                  <div className="mt-auto">
                    {!session?.user ? (
                      <Link
                        href={portalUrl("/login")}
                        className="w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-muted text-muted-foreground text-sm font-semibold hover:bg-muted/80 transition-colors"
                      >
                        Login untuk Bergabung
                      </Link>
                    ) : status === "APPROVED" ? (
                      <Link
                        href={`/komunitas/${community.slug}/ruang`}
                        className="w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-primary/10 text-primary text-sm font-bold hover:bg-primary/20 transition-colors"
                      >
                        <CheckCircle className="h-4 w-4" /> Masuk Ruang
                      </Link>
                    ) : status === "PENDING" ? (
                      <button
                        disabled
                        className="w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-500/20 text-sm font-semibold cursor-not-allowed"
                      >
                        <Clock className="h-4 w-4" /> Menunggu Persetujuan
                      </button>
                    ) : status === "REJECTED" ? (
                      <button
                        disabled
                        className="w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-destructive/10 text-destructive text-sm font-semibold cursor-not-allowed"
                      >
                        Pengajuan Ditolak
                      </button>
                    ) : (
                      <form
                        action={async () => {
                          "use server"
                          await joinCommunity(community.id)
                        }}
                      >
                        <button
                          type="submit"
                          className="w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all duration-300 shadow-sm"
                        >
                          <Plus className="h-4 w-4" /> Ajukan Bergabung
                        </button>
                      </form>
                    )}
                  </div>

                  <Link
                    href={`/komunitas/${community.slug}`}
                    className="mt-3 text-center text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
                  >
                    Lihat Detail
                  </Link>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
