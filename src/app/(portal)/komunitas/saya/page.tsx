import Link from "next/link"
import PortalNavbar from "../../navbar"
import PortalFooter from "../../footer"
import { Users, Clock, CheckCircle, ArrowRight } from "lucide-react"
import { getMyCommunities } from "@/server/actions/community"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"

export default async function KomunitasSayaPage() {
  const session = await auth()
  if (!session?.user) {
    redirect("/login?callbackUrl=/komunitas/saya")
  }

  const memberships = await getMyCommunities()
  const approved = memberships.filter(m => m.status === "APPROVED")
  const pending = memberships.filter(m => m.status === "PENDING")

  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[300px] bg-gradient-to-b from-primary/5 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-20 right-1/4 w-80 h-80 rounded-full bg-secondary/5 blur-3xl pointer-events-none -z-10" />

      <PortalNavbar />

      <main className="flex-1 pb-32 container mx-auto px-4 max-w-4xl pt-12">
        <div className="aurora-bg relative mb-8 rounded-2xl px-2 py-4">
          <h1 className="font-heading text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <Users className="h-8 w-8 text-primary" />
            <span className="text-aurora">Komunitas</span> Saya
          </h1>
          <p className="text-muted-foreground mt-2">
            Kelola keanggotaan dan akses ruang komunitas yang Anda ikuti.
          </p>
        </div>

        <div className="space-y-10">
          {/* Approved Communities */}
          <section>
            <h2 className="font-heading text-xl font-bold mb-4 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-emerald-500" /> Komunitas Aktif
            </h2>
            
            {approved.length === 0 ? (
              <div className="glass-card gradient-border rounded-xl border-dashed p-8 text-center">
                <p className="text-muted-foreground text-sm">Anda belum tergabung di komunitas manapun.</p>
                <Link href="/komunitas" className="inline-flex mt-4 text-primary font-semibold text-sm hover:underline">
                  Jelajahi Komunitas
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {approved.map(m => (
                  <div key={m.id} className="glass-card gradient-border rounded-xl p-5 shadow-sm flex flex-col hover:-translate-y-1 hover:glow-primary transition-all duration-300">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        {m.community.logo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={m.community.logo} alt="" className="h-10 w-10 object-contain rounded-lg" />
                        ) : (
                          <Users className="h-5 w-5" />
                        )}
                      </div>
                      <h3 className="font-heading font-bold">{m.community.name}</h3>
                    </div>
                    <div className="mt-auto pt-4 border-t">
                      <Link href={`/komunitas/${m.community.slug}`} className="flex items-center justify-between text-sm font-semibold text-primary hover:text-emerald-700 transition-colors group">
                        <span>Masuk Ruang</span>
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Pending Communities */}
          {pending.length > 0 && (
            <section>
              <h2 className="font-heading text-xl font-bold mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-500" /> Menunggu Persetujuan
              </h2>
              <div className="space-y-3">
                {pending.map(m => (
                  <div key={m.id} className="glass-card gradient-border rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-md bg-amber-50 text-amber-600 dark:bg-amber-950/30 flex items-center justify-center shrink-0">
                        <Users className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-heading font-semibold text-sm">{m.community.name}</h3>
                        <p className="text-xs text-muted-foreground">Diajukan pada {m.createdAt.toLocaleDateString('id-ID')}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 text-[10px] font-bold uppercase tracking-wider">
                      Pending
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <PortalFooter />
    </div>
  )
}
