import { MessageSquare, Layers } from "lucide-react"
import { auth } from "@/lib/auth"
import { getActiveOrgId } from "@/lib/workspace"
import { prisma } from "@/lib/prisma"

export default async function DashboardAspirasiPage() {
  const session = await auth()
  const userId = session?.user ? (session.user as any).id : ""
  
  const activeOrgId = await getActiveOrgId(userId)
  const activeOrg = activeOrgId 
    ? await prisma.organization.findUnique({ where: { id: activeOrgId } })
    : null

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold mb-2 uppercase tracking-wider rounded-full border border-secondary/30 bg-secondary/10 text-secondary-foreground px-3 py-1">
          <Layers className="h-3.5 w-3.5" />
          Workspace: {activeOrg?.name || "Global"}
        </div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <MessageSquare className="h-7 w-7 text-primary" />
          Kotak Masuk <span className="text-aurora">Aspirasi</span>
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Tinjau kritik, saran, dan pengaduan masuk yang ditujukan kepada {activeOrg?.name || "organisasi Anda"}.
        </p>
      </div>

      <div className="glass-card gradient-border rounded-2xl p-6">
        <h3 className="font-heading font-bold text-lg">Aspirasi Mahasiswa</h3>
        <p className="text-muted-foreground text-sm mt-1 mb-4">
          Anda dapat menanggapi laporan aspirasi secara resmi. Aspirasi berlabel anonim tidak menampilkan NIM pelapor demi privasi.
        </p>
        <div className="text-center py-12 text-muted-foreground text-sm border border-dashed rounded-lg">
          Kotak aspirasi kosong. Belum ada keluhan masuk untuk workspace ini.
        </div>
      </div>
    </div>
  )
}
