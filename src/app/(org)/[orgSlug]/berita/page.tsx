import { notFound } from "next/navigation"
import { getTenantBySubdomain } from "@/lib/tenant"
import { prisma } from "@/lib/prisma"
import { FileText, User, Calendar } from "lucide-react"

export default async function OrgBeritaPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>
}) {
  const { orgSlug } = await params
  const org = await getTenantBySubdomain(orgSlug)
  if (!org) notFound()

  const posts = await prisma.post.findMany({
    where: { organizationId: org.id, status: "PUBLISHED" },
    include: { author: true },
    orderBy: { createdAt: "desc" },
  })

  return (
    <main className="flex-1">
      <section className="aurora-bg relative py-14 text-center max-w-4xl mx-auto px-4 space-y-4">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          <FileText className="h-3.5 w-3.5" />
          Kabar &amp; Opini
        </div>
        <h1 className="font-heading text-3xl md:text-5xl font-extrabold tracking-tight leading-none">
          Berita &amp; Blog <span className="text-aurora">{org.name}</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto font-medium">
          Seluruh berita resmi dan artikel blog yang dipublikasikan oleh {org.name}.
        </p>
      </section>

      <div className="container mx-auto px-4 max-w-5xl pb-24">
        {posts.length === 0 ? (
          <div className="glass-card gradient-border text-center py-16 rounded-2xl max-w-md mx-auto">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-heading font-bold text-lg">Belum Ada Publikasi</h3>
            <p className="text-muted-foreground text-xs mt-1">Belum ada berita atau blog yang diterbitkan.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {posts.map((post) => (
              <div
                key={post.id}
                className="group glass-card gradient-border rounded-2xl p-6 hover:-translate-y-1 hover:glow-primary transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${post.type === "NEWS" ? "bg-primary/10 text-primary" : "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400"}`}
                  >
                    {post.type}
                  </span>
                  <h3 className="font-heading font-extrabold text-lg text-foreground mt-3 leading-snug group-hover:text-primary transition-colors line-clamp-2">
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
      </div>
    </main>
  )
}
