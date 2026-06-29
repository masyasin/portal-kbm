import Link from "next/link"
import { ShieldCheck } from "lucide-react"
import CekSertifikatClient from "./cek-client"

export const metadata = {
  title: "Cek E-Sertifikat | KBM Universitas Raharja",
  description: "Verifikasi keaslian e-sertifikat kegiatan kemahasiswaan Universitas Raharja dengan kode unik.",
}

export default function CekSertifikatLandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-primary/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-40 left-1/4 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none -z-10" />

      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/60 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center text-primary-foreground font-extrabold shadow-lg shadow-primary/20">R</span>
            <span className="text-lg font-black tracking-tight bg-gradient-to-r from-primary via-emerald-600 to-primary-foreground bg-clip-text text-transparent">KBM RAHARJA</span>
          </Link>
          <nav className="hidden sm:flex items-center gap-6 text-sm font-semibold text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">Beranda</Link>
            <Link href="/organisasi" className="hover:text-foreground transition-colors">Organisasi</Link>
            <Link href="/berita" className="hover:text-foreground transition-colors">Berita</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 pb-32 container mx-auto px-4 max-w-lg flex flex-col items-center justify-center pt-16">
        <div className="aurora-bg w-full glass-card gradient-border rounded-2xl p-8 shadow-xl space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-full blur-2xl pointer-events-none" />
          <div className="text-center space-y-3">
            <div className="h-16 w-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto border border-primary/20">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">
              Cek <span className="text-aurora">E-Sertifikat</span>
            </h1>
            <p className="text-sm text-muted-foreground">
              Masukkan kode verifikasi yang tertera pada sertifikat untuk memeriksa keasliannya.
            </p>
          </div>

          <CekSertifikatClient />
        </div>
      </main>

      <footer className="border-t border-border/40 py-10 bg-muted/10">
        <div className="container mx-auto px-4 text-center text-xs text-muted-foreground font-bold">
          © 2026 Universitas Raharja. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
