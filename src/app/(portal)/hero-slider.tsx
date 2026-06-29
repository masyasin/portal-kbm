"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, ArrowRight, Vote, BookOpen, Calendar, Megaphone } from "lucide-react"

const slides = [
  {
    image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1920&auto=format&fit=crop",
    accent: "from-emerald-600/30 to-primary/20",
    eyebrow: "Portal Resmi Kemahasiswaan",
    eyebrowIcon: <Vote className="h-3.5 w-3.5" />,
    title: "Satu Platform,\nSemua Organisasi",
    highlight: "Semua Organisasi",
    description: "Gerbang digital terpadu KBM Universitas Raharja — tempat aspirasi disalurkan, suara dihitung, dan karya mahasiswa dirayakan.",
    ctaPrimary: { label: "Masuk Bilik Suara", href: "/pemilu" },
    ctaSecondary: { label: "Jelajahi Direktori", href: "/organisasi" },
  },
  {
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1920&auto=format&fit=crop",
    accent: "from-blue-600/25 to-indigo-600/15",
    eyebrow: "Intelektual & Kreatif",
    eyebrowIcon: <BookOpen className="h-3.5 w-3.5" />,
    title: "Tulis, Publikasi,\nInspirasi Kampus",
    highlight: "Inspirasi Kampus",
    description: "Bagikan artikel ilmiah, opini mendalam, dan esai kreatif. Suara mahasiswa layak didengar lebih dari sekadar ruang kelas.",
    ctaPrimary: { label: "Baca Blog Mahasiswa", href: "/blog" },
    ctaSecondary: { label: "Lihat Agenda", href: "/agenda" },
  },
  {
    image: "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?q=80&w=1920&auto=format&fit=crop",
    accent: "from-amber-500/20 to-red-600/15",
    eyebrow: "Demokrasi Kampus",
    eyebrowIcon: <Vote className="h-3.5 w-3.5" />,
    title: "Pemira Digital\nAman & Rahasia",
    highlight: "Aman & Rahasia",
    description: "Sistem E-Voting KPU Mahasiswa dengan pemisahan identitas pemilih dari surat suara. Setiap suara terhitung, tidak ada yang tertukar.",
    ctaPrimary: { label: "Cek Status Pemilih", href: "/pemilu" },
    ctaSecondary: { label: "Aspirasi Saya", href: "/aspirasi" },
  },
  {
    image: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?q=80&w=1920&auto=format&fit=crop",
    accent: "from-purple-600/20 to-pink-600/15",
    eyebrow: "Komunitas & Aspirasi",
    eyebrowIcon: <Megaphone className="h-3.5 w-3.5" />,
    title: "Suara Mahasiswa\nLayak Didengar",
    highlight: "Layak Didengar",
    description: "Sampaikan kritik, keluhan, dan ide-ide segar ke BEM, DEMA, maupun jurusan masing-masing secara langsung melalui Kotak Aspirasi.",
    ctaPrimary: { label: "Kirim Aspirasi", href: "/aspirasi" },
    ctaSecondary: { label: "Bergabung Komunitas", href: "/komunitas" },
  },
]

export default function HeroSlider() {
  const [current, setCurrent] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [progress, setProgress] = useState(0)

  const DURATION = 7000

  const goTo = useCallback((index: number) => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setProgress(0)
    setTimeout(() => {
      setCurrent(index)
      setIsTransitioning(false)
    }, 600)
  }, [isTransitioning])

  const next = useCallback(() => goTo((current + 1) % slides.length), [current, goTo])
  const prev = useCallback(() => goTo((current - 1 + slides.length) % slides.length), [current, goTo])

  useEffect(() => {
    setProgress(0)
    const startTime = Date.now()
    const animFrame = () => {
      const elapsed = Date.now() - startTime
      const pct = Math.min((elapsed / DURATION) * 100, 100)
      setProgress(pct)
      if (pct < 100) requestAnimationFrame(animFrame)
    }
    const raf = requestAnimationFrame(animFrame)
    const timer = setInterval(next, DURATION)
    return () => { clearInterval(timer); cancelAnimationFrame(raf) }
  }, [current, next])

  const slide = slides[current]

  return (
    <div className="aurora-hero relative w-full h-[580px] md:h-[700px] overflow-hidden bg-slate-950 select-none">

      {/* ── Background Images (crossfade) ── */}
      {slides.map((s, i) => (
        <div
          key={i}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
            i === current ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={s.image}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center"
            style={{ filter: "brightness(0.20) saturate(1.05)" }}
          />
        </div>
      ))}

      {/* ── Cinematic overlays ── */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent z-10" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30 z-10" />
      {/* Colored accent per slide */}
      <div className={`absolute inset-0 bg-gradient-to-br ${slide.accent} z-10 transition-all duration-700`} />

      {/* ── Aurora brand glow (mengalir, blend screen) ── */}
      {/* Lapisan aurora berasal dari .aurora-hero::before — bercahaya hijau-emas menembus gambar. */}

      {/* Garis emas tipis di tepi atas (sentuhan 'perhiasan') */}
      <div className="absolute top-0 inset-x-0 h-px z-20 bg-gradient-to-r from-transparent via-secondary/60 to-transparent" />

      {/* ── Grain texture overlay ── */}
      <div
        className="absolute inset-0 z-10 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* ── Slide Content ── */}
      <div className="absolute inset-0 z-20 flex items-center">
        <div className="container mx-auto px-6 md:px-12 max-w-6xl">
          <div
            key={current}
            className="max-w-2xl space-y-6 md:space-y-8"
            style={{ animation: "fadeSlideUp 0.7s ease-out both" }}
          >
            {/* Eyebrow tag */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/15 bg-white/8 backdrop-blur-sm text-[11px] font-bold text-white/90 tracking-widest uppercase ring-1 ring-secondary/20">
              <span className="text-emerald-400">{slide.eyebrowIcon}</span>
              {slide.eyebrow}
            </div>

            {/* Main heading */}
            <h1
              className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-[1.05] tracking-tight"
              style={{ textShadow: "0 2px 40px rgba(0,0,0,0.5)" }}
            >
              {slide.title.split("\n").map((line, i) =>
                line === slide.highlight ? (
                  <span key={i} className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 bg-clip-text text-transparent">
                    {line}
                  </span>
                ) : (
                  <span key={i}>
                    {i > 0 && <br />}
                    {line}
                  </span>
                )
              )}
            </h1>

            {/* Description */}
            <p className="text-white/75 text-base md:text-lg leading-relaxed max-w-xl font-medium" style={{ textShadow: "0 1px 10px rgba(0,0,0,0.4)" }}>
              {slide.description}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href={slide.ctaPrimary.href}
                className="group glow-primary inline-flex h-13 items-center justify-center rounded-2xl bg-gradient-to-r from-primary via-emerald-500 to-emerald-400 px-8 py-3.5 text-[13px] font-extrabold text-white ring-1 ring-secondary/30 hover:scale-[1.03] active:scale-95 transition-all duration-200 gap-2"
              >
                {slide.ctaPrimary.label}
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href={slide.ctaSecondary.href}
                className="inline-flex h-13 items-center justify-center rounded-2xl border border-white/20 bg-white/8 backdrop-blur-md px-8 py-3.5 text-[13px] font-extrabold text-white hover:bg-white/15 hover:border-white/35 transition-all duration-200"
              >
                {slide.ctaSecondary.label}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── Slide Counter (top-right) ── */}
      <div className="absolute top-6 right-6 z-30 hidden md:flex items-center gap-3">
        <span className="text-white/40 text-xs font-bold tabular-nums">
          {String(current + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
        </span>
      </div>

      {/* ── Navigation Arrows ── */}
      <button
        onClick={prev}
        aria-label="Slide sebelumnya"
        className="absolute left-5 top-1/2 -translate-y-1/2 z-30 h-11 w-11 rounded-2xl border border-white/15 bg-white/8 backdrop-blur-md text-white hover:bg-white/18 hover:scale-110 active:scale-90 transition-all duration-200 hidden sm:flex items-center justify-center"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={next}
        aria-label="Slide berikutnya"
        className="absolute right-5 top-1/2 -translate-y-1/2 z-30 h-11 w-11 rounded-2xl border border-white/15 bg-white/8 backdrop-blur-md text-white hover:bg-white/18 hover:scale-110 active:scale-90 transition-all duration-200 hidden sm:flex items-center justify-center"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* ── Progress Dots + Bar ── */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-3 md:left-auto md:translate-x-0 md:right-8 md:bottom-8 md:items-end">
        <div className="flex gap-2 items-center">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Slide ${i + 1}`}
              className="group relative flex items-center justify-center"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  i === current
                    ? "w-8 h-2 bg-primary"
                    : "w-2 h-2 bg-white/25 group-hover:bg-white/50"
                }`}
              />
            </button>
          ))}
        </div>
        {/* Thin progress bar for current slide */}
        <div className="w-20 h-0.5 bg-white/15 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-emerald-400 rounded-full transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* ── CSS animation keyframes ── */}
      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
