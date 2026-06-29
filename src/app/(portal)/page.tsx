import Link from "next/link";
import PortalNavbar from "./navbar";
import PortalFooter from "./footer";
import HeroSlider from "./hero-slider";
import {
  Vote,
  MessageSquare,
  CheckCircle2,
  ShieldCheck,
  Lock,
  Layers,
  ArrowRight,
  Newspaper,
  Calendar,
  Users,
  Download,
  Medal,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: <ShieldCheck className="h-6 w-6" />,
    color: "from-emerald-500/15 to-emerald-500/5 border-emerald-500/20 text-emerald-600",
    badge: "Database Atomik Anonim",
    badgeColor: "text-emerald-700 bg-emerald-500/10 border-emerald-500/20",
    title: "E-Voting Tersegel (KPU)",
    desc: "Sistem Pemilihan Raya dengan enkripsi ganda dan pemisahan identitas pemilih dari surat suara — menjamin asas LUBER JURDIL secara mutlak.",
    href: "/pemilu",
  },
  {
    icon: <Layers className="h-6 w-6" />,
    color: "from-primary/15 to-primary/5 border-primary/20 text-primary",
    badge: "Isolasi Data Terjamin",
    badgeColor: "text-primary bg-primary/10 border-primary/20",
    title: "Multi-Tenant Subdomain",
    desc: "Setiap ormawa (BEM, DEMA, HMJ, UKM) memiliki situs profil mandiri di subdomain tersendiri, dikelola independen tanpa campur aduk data.",
    href: "/organisasi",
  },
  {
    icon: <MessageSquare className="h-6 w-6" />,
    color: "from-blue-500/15 to-blue-500/5 border-blue-500/20 text-blue-600",
    badge: "Routing Cerdas & Anonim",
    badgeColor: "text-blue-700 bg-blue-500/10 border-blue-500/20",
    title: "Aspirasi Terintegrasi",
    desc: "Saluran resmi bagi mahasiswa untuk menyampaikan kritik dan saran ke BEM maupun jurusan masing-masing secara langsung, terlacak, dan aman.",
    href: "/aspirasi",
  },
];

const quickLinks = [
  { icon: <Newspaper className="h-5 w-5" />, label: "Berita Resmi", sub: "Rilis pers & pengumuman", href: "/berita", color: "group-hover:text-orange-500" },
  { icon: <Calendar className="h-5 w-5" />, label: "Agenda Kampus", sub: "Jadwal kegiatan ormawa", href: "/agenda", color: "group-hover:text-blue-500" },
  { icon: <Users className="h-5 w-5" />, label: "Direktori Ormawa", sub: "BEM, DEMA, HMJ, UKM", href: "/organisasi", color: "group-hover:text-emerald-500" },
  { icon: <Download className="h-5 w-5" />, label: "Download Center", sub: "Dokumen & formulir", href: "/download", color: "group-hover:text-purple-500" },
  { icon: <Medal className="h-5 w-5" />, label: "E-Sertifikat", sub: "Verifikasi QR Code", href: "/cek-sertifikat", color: "group-hover:text-amber-500" },
  { icon: <Sparkles className="h-5 w-5" />, label: "Blog Mahasiswa", sub: "Artikel ilmiah & opini", href: "/blog", color: "group-hover:text-pink-500" },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">

      {/* Background glow radials */}
      <div className="fixed top-[300px] left-[10%] w-[500px] h-[500px] rounded-full bg-primary/5 blur-[100px] pointer-events-none -z-10" />
      <div className="fixed top-[700px] right-[12%] w-[380px] h-[380px] rounded-full bg-secondary/5 blur-[100px] pointer-events-none -z-10" />
      <div className="fixed top-[1100px] right-[5%] w-[400px] h-[400px] rounded-full bg-emerald-500/4 blur-[100px] pointer-events-none -z-10" />

      <PortalNavbar />
      <HeroSlider />

      {/* ── Stats Bar ── */}
      <section className="relative z-20 -mt-10 md:-mt-12 container mx-auto px-4 max-w-6xl">
        <div className="glass-card gradient-border rounded-3xl px-4 py-8 md:py-9">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 md:divide-x md:divide-secondary/20">
            {[
              { num: "11+", label: "Organisasi Aktif", sub: "BEM, DEMA, HMJ, UKM" },
              { num: "5.000+", label: "Mahasiswa Terdaftar", sub: "Daftar Pemilih Tetap" },
              { num: "100%", label: "Aman & Anonim", sub: "Enkripsi ganda E-Voting" },
              { num: "Real-time", label: "Rekapitulasi Suara", sub: "Live count Pemira" },
            ].map((stat) => (
              <div key={stat.label} className="text-center md:px-8 space-y-1">
                <div className="text-aurora font-heading text-3xl md:text-4xl font-extrabold tracking-tight">
                  {stat.num}
                </div>
                <div className="text-xs md:text-sm font-bold text-foreground">{stat.label}</div>
                <div className="text-[10px] text-muted-foreground font-medium">{stat.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Quick Access Links ── */}
      <section className="aurora-bg py-16 md:py-24 container mx-auto px-4 max-w-6xl relative z-10">
        <div className="text-center mb-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-[10px] font-extrabold uppercase tracking-wider text-secondary-foreground">
            Akses Cepat
          </div>
          <h2 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">Layanan yang Sering Dicari</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {quickLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group gradient-border glass-card flex flex-col items-center text-center gap-3 p-5 rounded-2xl hover:-translate-y-1.5 hover:glow-primary transition-all duration-300"
            >
              <div className={`text-muted-foreground transition-colors duration-200 ${item.color}`}>
                {item.icon}
              </div>
              <div>
                <p className="text-xs font-bold text-foreground leading-tight">{item.label}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{item.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Features Section ── */}
      <section className="aurora-bg py-16 md:py-24 border-t border-border/30 relative z-10">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-[10px] font-extrabold uppercase tracking-wider text-secondary-foreground">
              Fitur Unggulan
            </div>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
              Platform Digital KBM yang<br />
              <span className="text-aurora">Canggih &amp; Transparan</span>
            </h2>
            <p className="text-muted-foreground text-sm md:text-base font-medium leading-relaxed">
              Dirancang untuk meningkatkan partisipasi aktif, akuntabilitas, dan tata kelola kemahasiswaan secara menyeluruh.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f) => (
              <Link
                key={f.href}
                href={f.href}
                className={`group relative flex flex-col rounded-2xl border bg-gradient-to-br ${f.color} p-7 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 overflow-hidden`}
              >
                {/* Subtle glow on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-br from-white/3 to-transparent transition-opacity duration-300" />

                <div className="mb-6 h-12 w-12 rounded-xl bg-background/60 border border-border/60 flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-sm">
                  {f.icon}
                </div>

                <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{f.title}</h3>
                <p className="text-muted-foreground text-xs leading-relaxed mb-5 font-medium flex-1">{f.desc}</p>

                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1 text-[10px] border px-2.5 py-1 rounded-full font-bold ${f.badgeColor}`}>
                    <CheckCircle2 className="h-3 w-3" />
                    {f.badge}
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all duration-200" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-16 md:py-20 container mx-auto px-4 max-w-6xl relative z-10">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-white/8 shadow-2xl glow-gold">
          {/* Garis emas tipis di tepi atas */}
          <div className="absolute top-0 inset-x-0 h-px z-20 bg-gradient-to-r from-transparent via-secondary/70 to-transparent" />
          {/* Decorative glows inside card */}
          <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full bg-secondary/20 blur-3xl pointer-events-none" />
          <div className="absolute top-1/3 right-1/3 w-56 h-56 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
          {/* Noise grain */}
          <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 p-10 md:p-14">
            <div className="max-w-xl space-y-4 text-center md:text-left">
              <span className="inline-block text-[10px] uppercase tracking-widest font-extrabold bg-primary/20 border border-primary/30 text-emerald-400 px-4 py-1.5 rounded-full">
                Verifikasi DPT Pemira
              </span>
              <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-white leading-tight">
                Sudahkah Nama Anda<br />
                <span className="bg-gradient-to-r from-emerald-300 via-emerald-200 to-amber-300 bg-clip-text text-transparent">
                  Terdaftar sebagai Pemilih?
                </span>
              </h2>
              <p className="text-white/65 text-sm md:text-base leading-relaxed font-medium">
                Gunakan NIM Anda untuk memverifikasi status keaktifan di Daftar Pemilih Tetap (DPT) Pemira KBM Universitas Raharja.
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-3 w-full md:w-auto">
              <Link
                href="/pemilu"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-emerald-500 px-8 text-sm font-extrabold text-white shadow-xl shadow-primary/30 hover:shadow-primary/50 hover:scale-[1.03] active:scale-95 transition-all gap-2 whitespace-nowrap"
              >
                <Vote className="h-4 w-4" />
                Cek Status Pemilih
              </Link>
              <Link
                href="/aspirasi"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-white/20 bg-white/8 backdrop-blur-md px-8 text-sm font-extrabold text-white hover:bg-white/15 transition-all whitespace-nowrap"
              >
                Kirim Aspirasi
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PortalFooter />
    </div>
  );
}
