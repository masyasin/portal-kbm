import { prisma } from "@/lib/prisma"
import PortalNavbar from "../navbar"
import PortalFooter from "../footer"
import { MessageSquare } from "lucide-react"
import AspirasiClient from "./aspirasi-client"

export default async function PublicAspirasiPage() {
  // Ambil semua organisasi tujuan yang aktif untuk input select form
  const organizations = await prisma.organization.findMany({
    where: { active: true },
    orderBy: { name: "asc" }
  })

  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-primary/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-40 left-1/4 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-80 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-60 right-1/3 w-80 h-80 rounded-full bg-secondary/5 blur-3xl pointer-events-none -z-10" />

      {/* Shared Portal Navbar */}
      <PortalNavbar />

      {/* Hero */}
      <section className="aurora-bg relative py-20 text-center max-w-4xl mx-auto px-4 space-y-6">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          Aduan & Masukan Resmi
        </div>
        <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-none">
          Kotak Aspirasi <span className="text-aurora">Mahasiswa</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg leading-relaxed max-w-2xl mx-auto font-medium">
          Saluran resmi pelaporan kritik, keluhan, saran, dan ide untuk BEM maupun pengurus program studi Universitas Raharja.
        </p>
      </section>

      {/* Main Content (Aspirasi Client form component) */}
      <main className="flex-1 pb-32 container mx-auto px-4 max-w-4xl">
        <AspirasiClient 
          organizations={organizations.map((org: any) => ({
            id: org.id,
            name: org.name
          }))} 
        />
      </main>

      <PortalFooter />
    </div>
  )
}
