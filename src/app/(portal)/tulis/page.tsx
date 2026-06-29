import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import PortalNavbar from "../navbar"
import PortalFooter from "../footer"
import TulisClient from "./tulis-client"
import { PenLine } from "lucide-react"

export const metadata = {
  title: "Tulis Blog Mahasiswa | KBM Universitas Raharja",
  description: "Tulis dan kirim artikel blog mahasiswa untuk direview dan diterbitkan organisasi.",
}

export default async function TulisPage() {
  const session = await auth()
  // Wajib login untuk menulis. Arahkan ke login dengan callback kembali ke /tulis.
  if (!session || !session.user) {
    redirect("/login?callbackUrl=/tulis")
  }

  // Daftar organisasi tujuan blog (aktif). Mahasiswa memilih lingkup penerbit.
  const orgs = await prisma.organization.findMany({
    where: { active: true },
    select: { id: true, name: true, type: true },
    orderBy: { name: "asc" },
  })

  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-primary/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-40 left-1/4 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-80 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none -z-10" />

      <PortalNavbar />

      {/* Hero */}
      <section className="aurora-bg relative py-16 text-center max-w-4xl mx-auto px-4 space-y-5">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          <PenLine className="h-3.5 w-3.5" />
          Ruang Kreasi Mahasiswa
        </div>
        <h1 className="font-heading text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-none">
          Tulis <span className="text-aurora">Blog</span> Anda
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg leading-relaxed max-w-2xl mx-auto font-medium">
          Bagikan opini, esai, atau catatan belajar Anda. Tulisan akan ditinjau redaksi organisasi
          tujuan sebelum diterbitkan secara publik.
        </p>
      </section>

      {/* Form */}
      <main className="flex-1 pb-32 container mx-auto px-4 max-w-3xl">
        {orgs.length === 0 ? (
          <div className="glass-card gradient-border rounded-2xl p-12 text-center max-w-md mx-auto">
            <h3 className="font-heading font-bold text-lg">Belum Ada Organisasi Tujuan</h3>
            <p className="text-muted-foreground text-sm mt-1">
              Belum ada organisasi aktif yang dapat menerima tulisan blog saat ini.
            </p>
          </div>
        ) : (
          <TulisClient orgs={orgs} />
        )}
      </main>

      <PortalFooter />
    </div>
  )
}
