import { prisma } from "@/lib/prisma"
import PortalNavbar from "../navbar"
import PortalFooter from "../footer"
import { Globe, Award, Landmark, Users2, Layers, ShieldCheck, Flag, Music, Dumbbell } from "lucide-react"

export default async function PublicOrganisasiPage() {
  // Ambil semua organisasi aktif
  const organizations = await prisma.organization.findMany({
    where: { active: true },
    orderBy: { name: "asc" }
  })

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000"

  // Helper untuk mendapatkan icon dan warna aksen berdasarkan type/slug
  const getOrgDetails = (type: string, slug: string) => {
    const slugLower = slug.toLowerCase()
    if (slugLower.includes("musik")) {
      return {
        icon: <Music className="h-6 w-6 text-amber-500" />,
        badgeColor: "bg-amber-500/10 text-amber-500 border-amber-500/20",
        glowColor: "group-hover:shadow-amber-500/5"
      }
    }
    if (slugLower.includes("olahraga")) {
      return {
        icon: <Dumbbell className="h-6 w-6 text-emerald-500" />,
        badgeColor: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
        glowColor: "group-hover:shadow-emerald-500/5"
      }
    }
    if (slugLower === "kpu") {
      return {
        icon: <ShieldCheck className="h-6 w-6 text-rose-500" />,
        badgeColor: "bg-rose-500/10 text-rose-500 border-rose-500/20",
        glowColor: "group-hover:shadow-rose-500/5"
      }
    }
    if (slugLower === "panwaslu") {
      return {
        icon: <Flag className="h-6 w-6 text-orange-500" />,
        badgeColor: "bg-orange-500/10 text-orange-500 border-orange-500/20",
        glowColor: "group-hover:shadow-orange-500/5"
      }
    }
    if (type.includes("BEM")) {
      return {
        icon: <Users2 className="h-6 w-6 text-teal-500" />,
        badgeColor: "bg-teal-500/10 text-teal-500 border-teal-500/20",
        glowColor: "group-hover:shadow-teal-500/5"
      }
    }
    if (type.includes("DEMA")) {
      return {
        icon: <Landmark className="h-6 w-6 text-indigo-500" />,
        badgeColor: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
        glowColor: "group-hover:shadow-indigo-500/5"
      }
    }
    if (type.includes("HMJ")) {
      return {
        icon: <Layers className="h-6 w-6 text-blue-500" />,
        badgeColor: "bg-blue-500/10 text-blue-500 border-blue-500/20",
        glowColor: "group-hover:shadow-blue-500/5"
      }
    }
    return {
      icon: <Award className="h-6 w-6 text-emerald-600" />,
      badgeColor: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
      glowColor: "group-hover:shadow-emerald-500/5"
    }
  }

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
          Direktori KBM
        </div>
        <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-none">
          Direktori <span className="text-aurora">Organisasi</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg leading-relaxed max-w-2xl mx-auto font-medium">
          Daftar seluruh organisasi kemahasiswaan BEM, DEMA, Himpunan Mahasiswa Jurusan (HMJ), dan Unit Kegiatan Mahasiswa (UKM) di Universitas Raharja.
        </p>
      </section>

      {/* Directory Content (Direct Cards Grid - No Categorized Groupings or Filters) */}
      <main className="flex-1 pb-32 container mx-auto px-4 max-w-5xl">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
          {organizations.map((org: any) => {
            const subUrl = `http://${org.slug}.${rootDomain}`
            const details = getOrgDetails(org.type, org.slug)
            
            return (
              <div
                key={org.id}
                className={`group glass-card gradient-border relative rounded-2xl p-6 hover:-translate-y-1 hover:glow-primary transition-all duration-300 flex flex-col h-full ${details.glowColor}`}
              >
                {/* Accent glow on card hover */}
                <div className="absolute inset-0 rounded-2xl border border-primary/0 group-hover:border-primary/20 transition-colors pointer-events-none" />
                
                <div>
                  <div className="flex justify-between items-start">
                    <div className="h-12 w-12 rounded-xl bg-background/80 flex items-center justify-center border border-border/60 group-hover:scale-105 transition-transform shadow-sm">
                      {details.icon}
                    </div>
                    
                    <span className={`text-[10px] font-extrabold tracking-widest uppercase border px-2.5 py-1 rounded-full ${details.badgeColor}`}>
                      {org.type.replace(/_/g, " ")}
                    </span>
                  </div>
                  
                  <h3 className="font-heading font-extrabold text-lg text-foreground mt-5 leading-snug group-hover:text-primary transition-colors">
                    {org.name}
                  </h3>
                  
                  <p className="text-xs text-muted-foreground mt-3 leading-relaxed line-clamp-3">
                    {org.description || "Tidak ada rincian deskripsi profil organisasi."}
                  </p>
                </div>
                
                <div className="border-t border-border/40 pt-4 flex justify-between items-center text-xs mt-auto">
                  <span className="text-muted-foreground/80 font-bold uppercase tracking-wider text-[9px]">
                    Subdomain: {org.slug}
                  </span>
                  
                  <a 
                    href={subUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-primary font-bold hover:underline hover:translate-x-0.5 transition-transform"
                  >
                    Kunjungi Situs
                    <Globe className="h-4 w-4" />
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      </main>

      <PortalFooter />
    </div>
  )
}
