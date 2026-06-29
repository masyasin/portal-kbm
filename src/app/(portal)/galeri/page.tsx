import PortalNavbar from "../navbar"
import PortalFooter from "../footer"
import { prisma } from "@/lib/prisma"
import { safeUrl } from "@/lib/tenant"
import { Images } from "lucide-react"

export const metadata = {
  title: "Galeri Kegiatan | KBM Universitas Raharja",
  description: "Dokumentasi foto kegiatan organisasi kemahasiswaan Universitas Raharja.",
}

export default async function PublicGaleriPage() {
  const items = await prisma.galleryItem.findMany({
    include: { organization: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 120,
  })

  const photos = items
    .map((it) => ({ ...it, src: safeUrl(it.imageUrl) }))
    .filter((it) => it.src)

  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-primary/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-40 left-1/4 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none -z-10" />

      <PortalNavbar />

      <section className="aurora-bg relative py-20 text-center max-w-4xl mx-auto px-4 space-y-6">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          <Images className="h-3.5 w-3.5" />
          Dokumentasi Kegiatan
        </div>
        <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-none">
          <span className="text-aurora">Galeri</span> Kegiatan
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg leading-relaxed max-w-2xl mx-auto font-medium">
          Kumpulan momen kegiatan dari seluruh organisasi kemahasiswaan Universitas Raharja.
        </p>
      </section>

      <main className="flex-1 pb-32 container mx-auto px-4 max-w-6xl">
        {photos.length === 0 ? (
          <div className="glass-card gradient-border text-center py-20 rounded-2xl max-w-md mx-auto">
            <Images className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-heading font-bold text-lg">Belum Ada Foto</h3>
            <p className="text-muted-foreground text-xs mt-1">Belum ada dokumentasi foto yang diunggah organisasi.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((photo) => (
              <figure key={photo.id} className="group relative aspect-square overflow-hidden rounded-xl border border-border/40 glass-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.src}
                  alt={photo.caption || "Dokumentasi kegiatan"}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-[11px] font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  {photo.caption ? `${photo.caption} · ` : ""}
                  {photo.organization.name}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </main>

      <PortalFooter />
    </div>
  )
}
