import { getTenantWithDetails, safeUrl } from "@/lib/tenant"
import { notFound } from "next/navigation"
import Link from "next/link"
import {
  Mail,
  Phone,
  MapPin,
  Instagram,
  Twitter,
  Youtube,
  Send,
  ArrowRight,
} from "lucide-react"

export default async function OrgSubdomainPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>
}) {
  const { orgSlug } = await params

  const org = await getTenantWithDetails(orgSlug)
  if (!org || !org.active) {
    notFound()
  }

  // Parse JSON contact & social
  const contact = (org.contact as any) || {}
  const social = (org.social as any) || {}

  // Sanitasi URL yang dirender (cegah javascript:/data: dari data org)
  const ig = safeUrl(social.instagram)
  const tw = safeUrl(social.twitter)
  const yt = safeUrl(social.youtube)
  const tg = safeUrl(social.telegram)

  // Filter pengurus (yang memiliki jabatan/position)
  const officers = org.memberships.filter((m) => m.position && m.role !== "MEMBER")

  // Preview: tampilkan sebagian, selebihnya di subhalaman
  const latestPosts = org.posts.slice(0, 4)
  const upcomingEvents = org.events.slice(0, 4)

  return (
    <>
      {/* Hero Section */}
      <section className="aurora-bg relative py-20 bg-gradient-to-b from-primary/10 via-background to-background border-b border-border">
        <div className="absolute top-10 right-1/4 w-80 h-80 rounded-full bg-secondary/5 blur-3xl pointer-events-none -z-10" />
        <div className="container mx-auto px-4 text-center max-w-4xl">
          <span className="inline-flex items-center text-xs uppercase tracking-wider font-semibold border border-secondary/30 bg-secondary/10 text-secondary-foreground px-3 py-1 rounded-full">
            {org.type.replace(/_/g, " ")}
          </span>
          <h1 className="font-heading text-4xl md:text-5xl font-extrabold tracking-tight mt-6">
            Selamat Datang di Situs Resmi <br />
            <span className="text-aurora">{org.name}</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
            {org.description ||
              "Website profil resmi organisasi. Temukan informasi program kerja, berita, dan kepengurusan terbaru."}
          </p>
        </div>
      </section>

      {/* Vision & Mission Section */}
      <section id="profil" className="py-16 bg-background">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-4">
              <h2 className="font-heading text-2xl font-bold border-l-4 border-secondary pl-3">Visi</h2>
              <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                {org.vision || "Visi belum ditambahkan oleh pengurus organisasi."}
              </p>
            </div>
            <div className="space-y-4">
              <h2 className="font-heading text-2xl font-bold border-l-4 border-secondary pl-3">Misi</h2>
              <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                {org.mission || "Misi belum ditambahkan oleh pengurus organisasi."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Berita Terbaru Section */}
      <section id="berita" className="py-16 bg-muted/20 border-t border-border">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight">Berita &amp; Blog Terbaru</h2>
            <p className="text-muted-foreground mt-2 text-sm">
              Ikuti kabar perkembangan kegiatan dan opini mahasiswa terbaru dari {org.name}.
            </p>
          </div>

          {latestPosts.length > 0 ? (
            <>
              <div className="grid md:grid-cols-2 gap-6">
                {latestPosts.map((post) => (
                  <div
                    key={post.id}
                    className="glass-card gradient-border rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:glow-primary transition-all duration-300"
                  >
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mb-3 ${post.type === "NEWS" ? "bg-primary/10 text-primary" : "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400"}`}
                    >
                      {post.type}
                    </span>
                    <h3 className="font-heading font-bold text-lg text-foreground mb-2 line-clamp-2">{post.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3 mb-4">{post.content}</p>
                    <div className="flex justify-between items-center text-xs text-muted-foreground font-semibold border-t border-border pt-3">
                      <span>Oleh: {post.author.name}</span>
                      <span>{new Date(post.createdAt).toLocaleDateString("id-ID")}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-center mt-8">
                <Link
                  href="/berita"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:gap-2.5 transition-all"
                >
                  Lihat Semua Berita <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center p-8 bg-card border border-border rounded-xl">
              <p className="text-muted-foreground text-sm">Belum ada berita atau blog yang dipublikasikan.</p>
            </div>
          )}
        </div>
      </section>

      {/* Agenda Kegiatan Section */}
      <section id="agenda" className="py-16 bg-background border-t border-border">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight">Agenda Kegiatan</h2>
            <p className="text-muted-foreground mt-2 text-sm">
              Jadwal agenda kegiatan resmi yang diselenggarakan oleh {org.name}.
            </p>
          </div>

          {upcomingEvents.length > 0 ? (
            <>
              <div className="grid sm:grid-cols-2 gap-6">
                {upcomingEvents.map((event) => (
                  <div
                    key={event.id}
                    className="glass-card gradient-border rounded-2xl p-5 shadow-sm hover:-translate-y-1 hover:glow-primary transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <h3 className="font-heading font-bold text-lg text-foreground mb-2">{event.title}</h3>
                      <p className="text-muted-foreground text-sm leading-relaxed mb-4">{event.description}</p>
                    </div>
                    <div className="border-t border-border pt-3 space-y-1 text-xs text-muted-foreground font-semibold">
                      <div>Waktu: {new Date(event.date).toLocaleString("id-ID")}</div>
                      <div>Lokasi: {event.location}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-center mt-8">
                <Link
                  href="/agenda"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:gap-2.5 transition-all"
                >
                  Lihat Semua Agenda <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center p-8 bg-card border border-border rounded-xl">
              <p className="text-muted-foreground text-sm">Belum ada agenda kegiatan mendatang.</p>
            </div>
          )}
        </div>
      </section>

      {/* Officers Section */}
      <section id="pengurus" className="py-16 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight">Struktur Kepengurusan</h2>
            <p className="text-muted-foreground mt-2 text-sm">
              Rekan-rekan mahasiswa yang mengabdi dalam kepengurusan {org.name} periode ini.
            </p>
          </div>

          {officers.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {officers.map((officer) => (
                <div
                  key={officer.id}
                  className="glass-card gradient-border rounded-2xl p-5 text-center flex flex-col items-center hover:-translate-y-1 hover:glow-primary transition-all duration-300"
                >
                  <div className="h-14 w-14 rounded-full bg-gradient-to-br from-primary/15 to-secondary/15 text-primary flex items-center justify-center font-bold text-lg mb-4">
                    {officer.user.name[0].toUpperCase()}
                  </div>
                  <h4 className="font-heading font-bold text-foreground">{officer.user.name}</h4>
                  <p className="text-xs text-primary font-medium mt-1">{officer.position}</p>
                  <p className="text-xs text-muted-foreground mt-2">{officer.user.email}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-8 bg-card border border-border rounded-xl">
              <p className="text-muted-foreground text-sm">Belum ada data pengurus yang dipublikasikan.</p>
            </div>
          )}
        </div>
      </section>

      {/* Contact Section */}
      <section id="kontak" className="py-16 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h2 className="font-heading text-2xl font-bold">Informasi Kontak</h2>
              <p className="text-muted-foreground text-sm">
                Hubungi kami melalui saluran komunikasi resmi di bawah ini untuk berkolaborasi atau mengajukan pertanyaan.
              </p>

              <div className="space-y-4 text-sm">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-primary" />
                  <span>{contact.email || "kontak@raharja.ac.id"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-primary" />
                  <span>{contact.phone || "+62 21-552-9586"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-primary shrink-0" />
                  <span>{contact.address || "Jl. Jenderal Sudirman No.40, Tangerang, Banten"}</span>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h2 className="font-heading text-2xl font-bold">Media Sosial</h2>
              <p className="text-muted-foreground text-sm">
                Ikuti akun media sosial resmi kami untuk mendapatkan informasi kegiatan dan rilis terbaru.
              </p>

              <div className="flex gap-4">
                {ig && (
                  <a href={ig} target="_blank" rel="noopener noreferrer" className="h-10 w-10 rounded-lg border border-border flex items-center justify-center hover:bg-primary/10 hover:text-primary transition-colors">
                    <Instagram className="h-5 w-5" />
                  </a>
                )}
                {tw && (
                  <a href={tw} target="_blank" rel="noopener noreferrer" className="h-10 w-10 rounded-lg border border-border flex items-center justify-center hover:bg-primary/10 hover:text-primary transition-colors">
                    <Twitter className="h-5 w-5" />
                  </a>
                )}
                {yt && (
                  <a href={yt} target="_blank" rel="noopener noreferrer" className="h-10 w-10 rounded-lg border border-border flex items-center justify-center hover:bg-primary/10 hover:text-primary transition-colors">
                    <Youtube className="h-5 w-5" />
                  </a>
                )}
                {tg && (
                  <a href={tg} target="_blank" rel="noopener noreferrer" className="h-10 w-10 rounded-lg border border-border flex items-center justify-center hover:bg-primary/10 hover:text-primary transition-colors">
                    <Send className="h-5 w-5" />
                  </a>
                )}
                {!ig && !tw && !yt && !tg && (
                  <span className="text-xs text-muted-foreground">Belum ada tautan media sosial.</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
