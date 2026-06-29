"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import { Menu, X, ChevronDown } from "lucide-react"

const navLinks = [
  { href: "/", label: "Beranda" },
  { href: "/organisasi", label: "Organisasi" },
  { href: "/berita", label: "Berita" },
  { href: "/blog", label: "Blog" },
  { href: "/tulis", label: "Tulis" },
  { href: "/agenda", label: "Agenda" },
  { href: "/aspirasi", label: "Aspirasi" },
  { href: "/pemilu", label: "Pemilu" },
]

export default function PortalNavbar() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname.startsWith(href)
  }

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-border/50 bg-background/85 backdrop-blur-xl shadow-sm"
          : "border-b border-transparent bg-background/60 backdrop-blur-md"
      }`}
    >
      <div className="container mx-auto px-4 max-w-7xl h-[68px] flex items-center justify-between gap-8">

        {/* ── Logo ── */}
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <div className="relative h-9 w-9">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://raharja.ac.id/wp-content/uploads/2019/12/LOGO-UNIVERSITAS-RAHARJA-1-1.png"
              alt="Logo Universitas Raharja"
              className="h-9 w-9 object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="hidden sm:block">
            <span className="font-heading text-[15px] font-extrabold tracking-tight bg-gradient-to-r from-primary via-emerald-500 to-secondary bg-clip-text text-transparent">
              KBM Raharja
            </span>
            <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-[0.15em] leading-none mt-0.5">
              Portal Kemahasiswaan
            </p>
          </div>
        </Link>

        {/* ── Desktop Navigation ── */}
        <nav className="hidden lg:flex items-center gap-1 text-sm font-semibold flex-1 justify-center">
          {navLinks.map((link) => {
            const active = isActive(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-4 py-2 rounded-xl transition-all duration-200 ${
                  active
                    ? "text-primary bg-primary/8 font-bold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* ── Action Buttons (Desktop) ── */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <Link
            href="/login"
            className="inline-flex h-9 items-center justify-center rounded-xl border border-border/60 bg-transparent px-5 text-xs font-bold text-foreground/80 hover:text-foreground hover:border-border hover:bg-muted/40 transition-all duration-200"
          >
            Masuk
          </Link>
          <Link
            href="/login?register=true"
            className="inline-flex h-9 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-emerald-600 px-5 text-xs font-bold text-white shadow-md shadow-primary/20 ring-1 ring-secondary/30 hover:shadow-primary/40 hover:scale-[1.02] active:scale-95 transition-all duration-200"
          >
            Daftar Sekarang
          </Link>
        </div>

        {/* ── Mobile Menu Toggle ── */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
          className="lg:hidden p-2 rounded-xl border border-border/50 hover:bg-muted/50 text-foreground/70 hover:text-foreground transition-colors"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* ── Mobile Navigation Panel ── */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          mobileMenuOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="border-t border-border/30 bg-background/98 backdrop-blur-xl px-4 py-5 space-y-4 shadow-2xl">
          <nav className="grid grid-cols-2 gap-1.5">
            {navLinks.map((link) => {
              const active = isActive(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-3 rounded-xl text-sm font-bold transition-all text-center ${
                    active
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground border border-transparent"
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
          <div className="flex flex-col gap-2.5 pt-2 border-t border-border/20">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-border/60 text-sm font-bold transition-all hover:bg-muted/50"
            >
              Masuk ke Akun
            </Link>
            <Link
              href="/login?register=true"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-emerald-600 text-sm font-bold text-white shadow-lg"
            >
              Daftar Mahasiswa
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
