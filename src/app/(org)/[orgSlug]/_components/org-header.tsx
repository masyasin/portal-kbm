"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Menu, X } from "lucide-react"

const navLinks = [
  { href: "/", label: "Beranda" },
  { href: "/berita", label: "Berita" },
  { href: "/agenda", label: "Agenda" },
  { href: "/komunitas", label: "Komunitas" },
  { href: "/program-kerja", label: "Program Kerja" },
  { href: "/anggaran", label: "Anggaran" },
  { href: "/galeri", label: "Galeri" },
  { href: "/download", label: "Download" },
]

interface OrgHeaderProps {
  name: string
  logoUrl?: string
  loginUrl: string
}

export default function OrgHeader({ name, logoUrl, loginUrl }: OrgHeaderProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // pathname pada subdomain sudah di-rewrite ke /<slug>/<path>. Beranda = hanya
  // satu segmen (/<slug>); subhalaman dicocokkan berdasarkan akhiran path.
  const isActive = (href: string) => {
    if (href === "/") return pathname.split("/").filter(Boolean).length <= 1
    return pathname.endsWith(href) || pathname.includes(`${href}/`)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={name} className="h-9 w-9 rounded-full object-cover" />
          ) : (
            <span className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
              {name[0]}
            </span>
          )}
          <span className="font-heading text-base font-bold tracking-tight text-foreground line-clamp-1">
            {name}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
          {navLinks.map((link) => {
            const active = isActive(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-lg transition-colors ${
                  active
                    ? "text-primary bg-primary/8 font-bold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={loginUrl}
            className="hidden sm:inline-flex h-9 items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 glow-primary px-4 text-sm font-medium text-primary-foreground shadow transition-all hover:opacity-95"
          >
            Masuk Portal KBM
          </Link>
          <button
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            className="lg:hidden p-2 rounded-lg border border-border/50 hover:bg-muted/50 text-foreground/70"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 ${
          open ? "max-h-[520px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav className="border-t border-border/40 bg-background/98 backdrop-blur-xl px-4 py-4 grid grid-cols-2 gap-1.5">
          {navLinks.map((link) => {
            const active = isActive(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`px-4 py-3 rounded-xl text-sm font-bold text-center transition-all ${
                  active
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "text-muted-foreground hover:bg-muted/50 border border-transparent"
                }`}
              >
                {link.label}
              </Link>
            )
          })}
          <Link
            href={loginUrl}
            onClick={() => setOpen(false)}
            className="col-span-2 mt-1 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-emerald-600 text-sm font-bold text-white shadow"
          >
            Masuk Portal KBM
          </Link>
        </nav>
      </div>
    </header>
  )
}
