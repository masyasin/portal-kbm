import Link from "next/link"
import { ShieldCheck, ShieldX, ArrowLeft } from "lucide-react"
import { prisma } from "@/lib/prisma"

export default async function PublicCekSertifikatPage({
  params,
}: {
  params: Promise<{ kode: string }>
}) {
  const { kode } = await params

  const cert = await prisma.certificate.findUnique({
    where: { code: kode },
    include: { organization: { select: { name: true } } },
  })

  const valid = !!cert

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

      <main className="flex-1 pb-32 container mx-auto px-4 max-w-xl flex flex-col items-center justify-center pt-16">
        {valid ? (
          <div className="aurora-bg w-full glass-card gradient-border rounded-2xl p-8 shadow-xl text-center space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-full blur-2xl pointer-events-none" />
            <div className="h-16 w-16 rounded-full bg-emerald-500/10 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20 shadow-inner">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">Sertifikat <span className="text-aurora">Terverifikasi</span></h2>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Kode: {cert!.code}</p>
            </div>

            <div className="flex justify-center">
              {/* QR menuju URL verifikasi ini */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=${encodeURIComponent(`cek-sertifikat/${cert!.code}`)}`}
                alt="QR Verifikasi"
                className="h-28 w-28 rounded-lg border border-border bg-white p-1"
              />
            </div>

            <div className="border-t border-b border-border/40 py-4 text-left space-y-3.5 text-xs font-semibold text-muted-foreground">
              <Row label="Penerima" value={cert!.recipientName} />
              {cert!.role && <Row label="Peran" value={cert!.role} />}
              <Row label="Kegiatan" value={cert!.title} />
              <Row label="Penerbit" value={cert!.organization.name} />
              {cert!.eventDate && (
                <Row label="Tanggal Kegiatan" value={new Date(cert!.eventDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} />
              )}
              <Row label="Diterbitkan" value={new Date(cert!.issuedAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} />
            </div>

            <Link href="/" className="inline-flex h-11 items-center justify-center rounded-xl border border-input bg-background px-6 text-xs font-bold hover:bg-muted gap-2 transition-colors active:scale-95">
              <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
            </Link>
          </div>
        ) : (
          <div className="w-full glass-card gradient-border rounded-2xl p-8 shadow-xl text-center space-y-6">
            <div className="h-16 w-16 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto border border-destructive/20">
              <ShieldX className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">Sertifikat Tidak Ditemukan</h2>
              <p className="text-sm text-muted-foreground">
                Kode <span className="font-bold">{kode}</span> tidak terdaftar. Pastikan kode yang Anda masukkan benar.
              </p>
            </div>
            <Link href="/" className="inline-flex h-11 items-center justify-center rounded-xl border border-input bg-background px-6 text-xs font-bold hover:bg-muted gap-2 transition-colors">
              <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
            </Link>
          </div>
        )}
      </main>

      <footer className="border-t border-border/40 py-10 bg-muted/10">
        <div className="container mx-auto px-4 text-center text-xs text-muted-foreground font-bold">
          © 2026 Universitas Raharja. All rights reserved.
        </div>
      </footer>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center gap-4">
      <span>{label}:</span>
      <span className="text-foreground font-extrabold text-right">{value}</span>
    </div>
  )
}
