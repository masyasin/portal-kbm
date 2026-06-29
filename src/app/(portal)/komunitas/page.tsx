import Link from "next/link"
import PortalNavbar from "../navbar"
import PortalFooter from "../footer"
import { Users, MessageSquare, Plus, Clock, CheckCircle } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { joinCommunity } from "@/server/actions/community"
import { revalidatePath } from "next/cache"

export default async function PublicKomunitasPage() {
  const session = await auth()
  
  // Ambil semua komunitas
  const communities = await prisma.organization.findMany({
    where: {
      type: "KOMUNITAS",
      active: true
    },
    include: {
      parent: true
    },
    orderBy: {
      name: "asc"
    }
  })

  // Jika login, cek status keanggotaan
  let myMemberships: Record<string, string> = {}
  if (session?.user?.id) {
    const memberships = await prisma.communityMember.findMany({
      where: { userId: session.user.id }
    })
    memberships.forEach(m => {
      myMemberships[m.communityId] = m.status
    })
  }

  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-primary/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-40 left-1/4 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-80 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-60 right-1/3 w-80 h-80 rounded-full bg-secondary/5 blur-3xl pointer-events-none -z-10" />

      <PortalNavbar />

      <section className="aurora-bg relative py-20 text-center max-w-4xl mx-auto px-4 space-y-6">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          Ruang Kolaborasi Mahasiswa
        </div>
        <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-none">
          <span className="text-aurora">Komunitas</span> Mahasiswa
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg leading-relaxed max-w-2xl mx-auto font-medium">
          Temukan dan bergabunglah dengan berbagai komunitas minat, bakat, hobi, riset, dan unit diskusi kemahasiswaan Universitas Raharja.
        </p>
      </section>

      <main className="flex-1 pb-32 container mx-auto px-4 max-w-5xl">
        {communities.length === 0 ? (
          <div className="glass-card gradient-border rounded-2xl p-12 text-center shadow-sm space-y-4 max-w-lg mx-auto">
            <MessageSquare className="h-12 w-12 text-muted-foreground/50 mx-auto" />
            <p className="text-muted-foreground font-medium">Belum ada komunitas yang tersedia saat ini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {communities.map((community) => {
              const status = myMemberships[community.id]
              
              return (
                <div key={community.id} className="glass-card gradient-border rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:glow-primary transition-all duration-300 group flex flex-col h-full">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      {community.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={community.logo} alt={community.name} className="h-12 w-12 object-contain rounded-xl" />
                      ) : (
                        <Users className="h-6 w-6" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-lg leading-tight group-hover:text-primary transition-colors">{community.name}</h3>
                      {community.parent && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Di bawah naungan <span className="font-semibold">{community.parent.name}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1">
                    {community.description || "Komunitas terbuka untuk mahasiswa Universitas Raharja."}
                  </p>

                  <div className="mt-auto">
                    {!session?.user ? (
                      <Link href="/login" className="w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-muted text-muted-foreground text-sm font-semibold hover:bg-muted/80 transition-colors">
                        Login untuk Bergabung
                      </Link>
                    ) : status === "APPROVED" ? (
                      <Link href={`/komunitas/${community.slug}`} className="w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-primary/10 text-primary text-sm font-bold hover:bg-primary/20 transition-colors">
                        <CheckCircle className="h-4 w-4" /> Masuk Ruang
                      </Link>
                    ) : status === "PENDING" ? (
                      <button disabled className="w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-500/20 text-sm font-semibold cursor-not-allowed">
                        <Clock className="h-4 w-4" /> Menunggu Persetujuan
                      </button>
                    ) : status === "REJECTED" ? (
                      <button disabled className="w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-destructive/10 text-destructive text-sm font-semibold cursor-not-allowed">
                        Pengajuan Ditolak
                      </button>
                    ) : (
                      <form action={async () => {
                        "use server"
                        await joinCommunity(community.id)
                      }}>
                        <button type="submit" className="w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 hover:glow-gold transition-all duration-300 shadow-sm">
                          <Plus className="h-4 w-4" /> Ajukan Bergabung
                        </button>
                      </form>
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
