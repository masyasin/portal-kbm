import { prisma } from "@/lib/prisma"
import PortalNavbar from "../navbar"
import PortalFooter from "../footer"
import { FileText, Calendar, User } from "lucide-react"

export default async function PublicBlogPage() {
  // Ambil semua artikel blog mahasiswa yang terbit
  const posts = await prisma.post.findMany({
    where: {
      type: "BLOG",
      status: "PUBLISHED"
    },
    include: {
      organization: true,
      author: true
    },
    orderBy: {
      createdAt: "desc"
    }
  })

  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-primary/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-40 left-1/4 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-80 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-60 right-1/3 w-80 h-80 rounded-full bg-secondary/5 blur-3xl pointer-events-none -z-10" />

      {/* Shared Portal Navbar */}
      <PortalNavbar />

      {/* Hero */}
      <section className="aurora-bg relative py-20 text-center max-w-4xl mx-auto px-4 space-y-6">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          Kreativitas & Opini Mahasiswa
        </div>
        <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-none">
          Blog <span className="text-aurora">Mahasiswa</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg leading-relaxed max-w-2xl mx-auto font-medium">
          Artikel ilmiah, catatan belajar, opini, dan esai kreatif yang dipublikasikan secara terbuka oleh Keluarga Besar Mahasiswa Universitas Raharja.
        </p>
      </section>

      {/* Blog Feed Grid */}
      <main className="flex-1 pb-32 container mx-auto px-4 max-w-4xl">
        {posts.length === 0 ? (
          <div className="glass-card gradient-border text-center py-20 rounded-2xl max-w-md mx-auto">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-heading font-bold text-lg">Belum Ada Artikel</h3>
            <p className="text-muted-foreground text-xs mt-1">Belum ada mahasiswa yang memublikasikan tulisan blog mereka.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {posts.map((post: any) => (
              <div
                key={post.id}
                className="group glass-card gradient-border relative rounded-2xl p-6 hover:-translate-y-1 hover:glow-primary transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <span className="text-[9px] font-extrabold text-secondary-foreground bg-secondary/10 border border-secondary/30 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Blog: {post.organization.name}
                  </span>

                  <h3 className="font-heading font-extrabold text-lg text-foreground mt-4 leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  
                  <p className="text-xs text-muted-foreground mt-3 leading-relaxed line-clamp-4 whitespace-pre-wrap font-medium">
                    {post.content}
                  </p>
                </div>

                <div className="border-t border-border/40 mt-6 pt-4 flex items-center justify-between text-xs text-muted-foreground font-bold">
                  <span className="flex items-center gap-1.5">
                    <User className="h-4 w-4 text-primary" />
                    {post.author.name}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-primary" />
                    {new Date(post.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <PortalFooter />
    </div>
  )
}
