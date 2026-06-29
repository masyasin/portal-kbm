import Link from "next/link"
import PortalNavbar from "../navbar"
import PortalFooter from "../footer"
import { Layers } from "lucide-react"

export default function PublicTentangPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-primary/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-40 left-1/4 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-80 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-20 right-1/3 w-80 h-80 rounded-full bg-secondary/5 blur-3xl pointer-events-none -z-10" />


      <PortalNavbar />



      {/* Hero */}
      <section className="aurora-bg relative py-20 text-center max-w-4xl mx-auto px-4 space-y-6">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          Profil Lembaga Kemahasiswaan
        </div>
        <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-none">
          Tentang KBM <span className="text-aurora">Raharja</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg leading-relaxed max-w-2xl mx-auto font-medium">
          Mengenal Keluarga Besar Mahasiswa (KBM) Universitas Raharja sebagai wadah kolaborasi, inovasi, dan aspirasi.
        </p>
      </section>

      {/* Main Content */}
      <main className="flex-1 pb-32 container mx-auto px-4 max-w-3xl">
        <div className="glass-card gradient-border rounded-2xl p-8 shadow-xl space-y-6 text-sm text-foreground/80 leading-relaxed font-medium font-sans">
          <h3 className="font-heading font-extrabold text-xl text-foreground">Sekilas KBM Universitas Raharja</h3>
          <p>
            Keluarga Besar Mahasiswa (KBM) Universitas Raharja dibentuk sebagai wadah formal kemahasiswaan yang menaungi Badan Eksekutif Mahasiswa (BEM), Dewan Mahasiswa (DEMA), Himpunan Mahasiswa Jurusan (HMJ), serta Unit Kegiatan Mahasiswa (UKM).
          </p>
          <p>
            Tujuan utama pembentukan portal KBM ini adalah untuk mewujudkan digitalisasi kampus yang dinamis, terintegrasi, transparan, dan akuntabel di lingkungan kemahasiswaan Universitas Raharja, termasuk pelaksanaan Pemilihan Raya (Pemira) secara digital (E-Voting).
          </p>
        </div>
      </main>

      <PortalFooter />
    </div>
  )
}
