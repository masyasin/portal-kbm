import { notFound } from "next/navigation"
import { getTenantBySubdomain, safeUrl } from "@/lib/tenant"
import { prisma } from "@/lib/prisma"
import { FileDown, Download, FolderOpen } from "lucide-react"

export default async function OrgDownloadPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>
}) {
  const { orgSlug } = await params
  const org = await getTenantBySubdomain(orgSlug)
  if (!org) notFound()

  const docs = await prisma.document.findMany({
    where: { organizationId: org.id },
    orderBy: { createdAt: "desc" },
  })

  // Kelompokkan per kategori
  const byCategory = new Map<string, typeof docs>()
  for (const doc of docs) {
    const cat = doc.category || "Umum"
    if (!byCategory.has(cat)) byCategory.set(cat, [])
    byCategory.get(cat)!.push(doc)
  }
  const categories = Array.from(byCategory.entries())

  return (
    <main className="flex-1">
      <section className="aurora-bg relative py-14 text-center max-w-4xl mx-auto px-4 space-y-4">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          <FileDown className="h-3.5 w-3.5" />
          Pusat Unduhan
        </div>
        <h1 className="font-heading text-3xl md:text-5xl font-extrabold tracking-tight leading-none">
          Download <span className="text-aurora">{org.name}</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto font-medium">
          Unduh dokumen resmi, formulir, dan arsip dari {org.name}.
        </p>
      </section>

      <div className="container mx-auto px-4 max-w-3xl pb-24 space-y-8">
        {docs.length === 0 ? (
          <div className="glass-card gradient-border text-center py-16 rounded-2xl max-w-md mx-auto">
            <FileDown className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-heading font-bold text-lg">Belum Ada Berkas</h3>
            <p className="text-muted-foreground text-xs mt-1">Belum ada dokumen yang tersedia untuk diunduh.</p>
          </div>
        ) : (
          categories.map(([category, list]) => (
            <div key={category} className="glass-card gradient-border rounded-2xl p-6 shadow-sm">
              <h2 className="font-heading font-bold text-base flex items-center gap-2 border-b border-border pb-3 mb-2">
                <FolderOpen className="h-4 w-4 text-primary" /> {category}
              </h2>
              <div className="divide-y divide-border">
                {list.map((doc) => {
                  const href = safeUrl(doc.fileUrl)
                  return (
                    <div key={doc.id} className="py-4 flex justify-between items-center gap-4">
                      <div className="min-w-0">
                        <h4 className="font-heading font-extrabold text-sm text-foreground truncate">{doc.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1">
                          {[doc.fileType?.toUpperCase(), doc.fileSize].filter(Boolean).join(" · ") || "Berkas"}
                          {doc.description ? ` · ${doc.description}` : ""}
                        </p>
                      </div>
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 h-9 px-4 inline-flex items-center justify-center rounded-xl border border-primary text-primary hover:bg-primary/5 text-xs font-bold gap-1.5 transition-colors"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Unduh
                        </a>
                      ) : (
                        <span className="shrink-0 text-xs text-muted-foreground">Tautan tidak valid</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  )
}
