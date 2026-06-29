import Link from "next/link"

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <circle cx="12" cy="12" r="4"/>
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none"/>
    </svg>
  )
}

function TwitterXIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  )
}

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  )
}

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.96 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  )
}

const footerLinks = {
  portal: [
    { label: "Beranda", href: "/" },
    { label: "Direktori Organisasi", href: "/organisasi" },
    { label: "Berita", href: "/berita" },
    { label: "Blog Mahasiswa", href: "/blog" },
    { label: "Agenda & Kegiatan", href: "/agenda" },
  ],
  layanan: [
    { label: "Kotak Aspirasi", href: "/aspirasi" },
    { label: "Bilik Suara (Pemira)", href: "/pemilu" },
    { label: "Galeri Kegiatan", href: "/galeri" },
    { label: "Program Kerja", href: "/program-kerja" },
    { label: "Komunitas", href: "/komunitas" },
    { label: "Cek E-Sertifikat", href: "/cek-sertifikat" },
  ],
  lainnya: [
    { label: "Tentang KBM", href: "/tentang" },
    { label: "Alumni Raharja", href: "/alumni" },
    { label: "Masuk Dashboard", href: "/login" },
    { label: "Universitas Raharja", href: "https://raharja.ac.id", external: true },
  ],
}

const socialLinks = [
  { href: "https://instagram.com/kbm_raharja", icon: <InstagramIcon />, label: "Instagram" },
  { href: "https://twitter.com/kbm_raharja", icon: <TwitterXIcon />, label: "Twitter / X" },
  { href: "https://youtube.com/@kbm_raharja", icon: <YoutubeIcon />, label: "YouTube" },
  { href: "https://t.me/kbm_raharja", icon: <TelegramIcon />, label: "Telegram" },
  { href: "https://linkedin.com/company/kbm-raharja", icon: <LinkedInIcon />, label: "LinkedIn" },
]

export default function PortalFooter() {
  return (
    <footer className="aurora-bg relative border-t border-border/40 bg-background/80 backdrop-blur-lg overflow-hidden">
      {/* Garis emas tipis di tepi atas */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-secondary/60 to-transparent pointer-events-none" />
      {/* Ambient glow */}
      <div className="absolute bottom-0 left-1/3 -translate-x-1/2 w-[480px] h-40 bg-primary/5 blur-3xl pointer-events-none rounded-full" />
      <div className="absolute bottom-0 right-1/4 w-[360px] h-32 bg-secondary/5 blur-3xl pointer-events-none rounded-full" />

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 max-w-6xl py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">

          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-5">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://raharja.ac.id/wp-content/uploads/2019/12/LOGO-UNIVERSITAS-RAHARJA-1-1.png"
                alt="Logo Universitas Raharja"
                className="h-11 w-11 object-contain"
              />
              <div>
                <p className="font-heading text-base font-extrabold tracking-tight bg-gradient-to-r from-primary via-emerald-500 to-secondary bg-clip-text text-transparent">
                  KBM Universitas Raharja
                </p>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-widest">
                  Keluarga Besar Mahasiswa
                </p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs font-medium">
              Platform digital terpadu untuk kolaborasi, demokrasi, dan tata kelola seluruh organisasi kemahasiswaan di Universitas Raharja.
            </p>

            {/* Social Media */}
            <div className="space-y-3">
              <p className="text-xs font-bold text-foreground uppercase tracking-wider">Ikuti Kami</p>
              <div className="flex items-center gap-2.5">
                {socialLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="group h-9 w-9 rounded-xl border border-border/60 bg-card/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/40 hover:bg-primary/5 hover:scale-110 transition-all duration-200"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Contact */}
            <div className="space-y-1.5">
              <p className="text-[11px] text-muted-foreground font-medium">
                📧 <a href="mailto:bem@raharja.ac.id" className="hover:text-primary transition-colors">bem@raharja.ac.id</a>
              </p>
              <p className="text-[11px] text-muted-foreground font-medium">
                📍 Jl. Jenderal Sudirman No.40, Cikokol, Tangerang
              </p>
            </div>
          </div>

          {/* Portal Links */}
          <div className="space-y-5">
            <h4 className="text-xs font-black uppercase tracking-widest text-foreground">
              Portal
            </h4>
            <ul className="space-y-3">
              {footerLinks.portal.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors font-medium"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Layanan Links */}
          <div className="space-y-5">
            <h4 className="text-xs font-black uppercase tracking-widest text-foreground">
              Layanan
            </h4>
            <ul className="space-y-3">
              {footerLinks.layanan.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors font-medium"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Lainnya Links */}
          <div className="space-y-5">
            <h4 className="text-xs font-black uppercase tracking-widest text-foreground">
              Tautan
            </h4>
            <ul className="space-y-3">
              {footerLinks.lainnya.map((l) => (
                <li key={l.href}>
                  {(l as any).external ? (
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-muted-foreground hover:text-primary transition-colors font-medium inline-flex items-center gap-1"
                    >
                      {l.label}
                      <span className="text-[10px] opacity-50">↗</span>
                    </a>
                  ) : (
                    <Link
                      href={l.href}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors font-medium"
                    >
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border/30 relative z-10">
        <div className="container mx-auto px-4 max-w-6xl py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-muted-foreground font-medium text-center sm:text-left">
            © {new Date().getFullYear()} Keluarga Besar Mahasiswa (KBM) Universitas Raharja. Hak cipta dilindungi.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-widest">
              Dibuat dengan ❤ oleh Tim Teknologi KBM
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
