import { Image as ImageIcon, Layers } from "lucide-react"
import { auth } from "@/lib/auth"
import { getActiveOrgId } from "@/lib/workspace"
import { prisma } from "@/lib/prisma"
import GaleriClient from "./galeri-client"

export default async function DashboardGaleriPage() {
  const session = await auth()
  const userId = session?.user ? (session.user as any).id : ""

  const activeOrgId = await getActiveOrgId(userId)
  const activeOrg = activeOrgId
    ? await prisma.organization.findUnique({ where: { id: activeOrgId } })
    : null

  const items = activeOrgId
    ? await prisma.galleryItem.findMany({
        where: { organizationId: activeOrgId },
        orderBy: { createdAt: "desc" },
      })
    : []

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary-foreground mb-2 uppercase tracking-wider">
          <Layers className="h-3.5 w-3.5" />
          Workspace: {activeOrg?.name || "Global"}
        </div>
        <h1 className="text-2xl md:text-3xl font-heading font-extrabold tracking-tight flex items-center gap-2">
          <ImageIcon className="h-7 w-7 text-primary" />
          <span className="text-aurora">Galeri</span> Kegiatan
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Unggah dokumentasi foto kegiatan untuk ditampilkan di situs profil publik organisasi.
        </p>
      </div>

      {activeOrg ? (
        <GaleriClient orgSlug={activeOrg.slug} initialItems={JSON.parse(JSON.stringify(items))} />
      ) : (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center">
          <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-lg">Workspace Tidak Aktif</h3>
          <p className="text-muted-foreground mt-1 text-sm">Pilih workspace organisasi aktif di sidebar.</p>
        </div>
      )}
    </div>
  )
}
