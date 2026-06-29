import { Settings, Layers } from "lucide-react"
import { auth } from "@/lib/auth"
import { getActiveOrgId } from "@/lib/workspace"
import { prisma } from "@/lib/prisma"

export default async function DashboardPengaturanSitusPage() {
  const session = await auth()
  const userId = session?.user ? (session.user as any).id : ""
  
  const activeOrgId = await getActiveOrgId(userId)
  const activeOrg = activeOrgId 
    ? await prisma.organization.findUnique({ where: { id: activeOrgId } })
    : null

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
          <Layers className="h-3.5 w-3.5" />
          Workspace: {activeOrg?.name || "Global"}
        </div>
        <h1 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight flex items-center gap-2">
          <Settings className="h-7 w-7 text-primary" />
          Pengaturan <span className="text-aurora">Situs</span> Profil
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Sesuaikan detail kontak, logo, deskripsi visi misi, dan warna tema situs subdomain ormawa Anda.
        </p>
      </div>

      <div className="glass-card gradient-border rounded-2xl p-6">
        <span className="inline-flex items-center rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary-foreground">
          Branding
        </span>
        <h3 className="font-heading font-bold text-lg mt-3">Branding & Kustomisasi Situs</h3>
        <p className="text-muted-foreground text-sm mt-1 mb-4">
          Perubahan pada halaman ini akan langsung berdampak pada tampilan publik situs subdomain {activeOrg?.slug || "organisasi Anda"}.
        </p>
        <div className="text-center py-12 text-muted-foreground text-sm border border-dashed border-primary/20 rounded-xl">
          Pengaturan konfigurasi kustomisasi situs untuk workspace ini.
        </div>
      </div>
    </div>
  )
}
