import Link from "next/link"
import PortalNavbar from "../navbar"
import PortalFooter from "../footer"
import { FileDown, Download, Search } from "lucide-react"

export default function PublicDownloadPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-primary/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-40 left-1/4 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-80 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-60 right-1/3 w-80 h-80 rounded-full bg-secondary/5 blur-3xl pointer-events-none -z-10" />


      <PortalNavbar />


      {/* Hero */}
      <section className="aurora-bg relative py-20 text-center max-w-4xl mx-auto px-4 space-y-6">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          Pusat Unduhan Berkas
        </div>
        <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-none">
          <span className="text-aurora">Download</span> Center
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg leading-relaxed max-w-2xl mx-auto font-medium">
          Unduh dokumen resmi, AD/ART, form pengajuan anggaran, regulasi Pemira, dan arsip dokumen KBM Universitas Raharja secara bebas.
        </p>
      </section>

      {/* Main Content */}
      <main className="flex-1 pb-32 container mx-auto px-4 max-w-4xl space-y-6">
        <div className="glass-card gradient-border rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Search className="h-5 w-5 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Cari berkas dokumen resmi..."
              className="w-full bg-transparent text-sm focus:outline-none font-medium"
            />
          </div>

          <div className="divide-y divide-border">
            {/* Doc item */}
            <div className="py-4 flex justify-between items-center gap-4">
              <div>
                <h4 className="font-heading font-extrabold text-sm text-foreground">Undang-Undang Pemilihan Raya Mahasiswa 2026</h4>
                <p className="text-xs text-muted-foreground mt-1">PDF (2.4 MB) · Diunggah oleh KPU Mahasiswa</p>
              </div>
              <button className="h-9 px-4 inline-flex items-center justify-center rounded-xl border border-primary text-primary hover:bg-primary/5 text-xs font-bold gap-1.5 transition-colors">
                <Download className="h-3.5 w-3.5" />
                Unduh
              </button>
            </div>
            
            {/* Doc item */}
            <div className="py-4 flex justify-between items-center gap-4">
              <div>
                <h4 className="font-heading font-extrabold text-sm text-foreground">Formulir Pengajuan Proposal Kegiatan & Anggaran Ormawa</h4>
                <p className="text-xs text-muted-foreground mt-1">DOCX (340 KB) · Diunggah oleh DEMA/PAL</p>
              </div>
              <button className="h-9 px-4 inline-flex items-center justify-center rounded-xl border border-primary text-primary hover:bg-primary/5 text-xs font-bold gap-1.5 transition-colors">
                <Download className="h-3.5 w-3.5" />
                Unduh
              </button>
            </div>
          </div>
        </div>
      </main>

      <PortalFooter />
    </div>
  )
}
