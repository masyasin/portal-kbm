import { notFound } from "next/navigation"
import { getTenantBySubdomain, safeUrl } from "@/lib/tenant"
import { prisma } from "@/lib/prisma"
import { Images } from "lucide-react"

export default async function OrgGaleriPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>
}) {
  const { orgSlug } = await params
  const org = await getTenantBySubdomain(orgSlug)
  if (!org) notFound()

  const items = await prisma.galleryItem.findMany({
    where: { organizationId: org.id },
    orderBy: { createdAt: "desc" },
  })

  // Sanitasi URL gambar (data dikontrol admin org)
  const photos = items
    .map((it) => ({ ...it, src: safeUrl(it.imageUrl) }))
    .filter((it) => it.src)

  return (
    <main className="flex-1">
      <section className="aurora-bg relative py-14 text-center max-w-4xl mx-auto px-4 space-y-4">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          <Images className="h-3.5 w-3.5" />
          Dokumentasi Kegiatan
        </div>
        <h1 className="font-heading text-3xl md:text-5xl font-extrabold tracking-tight leading-none">
          Galeri <span className="text-aurora">{org.name}</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto font-medium">
          Momen kegiatan dan program kerja {org.name}.
        </p>
      </section>

      <div className="container mx-auto px-4 max-w-5xl pb-24">
        {photos.length === 0 ? (
          <div className="glass-card gradient-border text-center py-16 rounded-2xl max-w-md mx-auto">
            <Images className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-heading font-bold text-lg">Belum Ada Foto</h3>
            <p className="text-muted-foreground text-xs mt-1">Belum ada dokumentasi foto yang diunggah.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((photo) => (
              <figure
                key={photo.id}
                className="group relative aspect-square overflow-hidden rounded-xl border border-border/40 glass-card"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.src}
                  alt={photo.caption || "Dokumentasi kegiatan"}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                {photo.caption && (
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-[11px] font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    {photo.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
