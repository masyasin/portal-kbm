import { Send, Layers } from "lucide-react"
import { auth } from "@/lib/auth"
import { getActiveOrgId } from "@/lib/workspace"
import { prisma } from "@/lib/prisma"
import IntegrasiClient from "./integrasi-client"

export default async function DashboardIntegrasiPage() {
  const session = await auth()
  const userId = session?.user ? (session.user as any).id : ""

  const activeOrgId = await getActiveOrgId(userId)
  const activeOrg = activeOrgId
    ? await prisma.organization.findUnique({ where: { id: activeOrgId } })
    : null

  const integration = activeOrgId
    ? await prisma.integration.findUnique({ where: { organizationId: activeOrgId } })
    : null

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
          <Layers className="h-3.5 w-3.5" />
          Workspace: {activeOrg?.name || "Global"}
        </div>
        <h1 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight flex items-center gap-2">
          <Send className="h-7 w-7 text-primary" />
          Integrasi Broadcast <span className="text-aurora">Telegram</span>
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Hubungkan bot Telegram organisasi untuk auto-broadcast berita yang dipublikasikan.
        </p>
      </div>

      {activeOrg ? (
        <IntegrasiClient initialData={integration ? JSON.parse(JSON.stringify(integration)) : null} />
      ) : (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center">
          <Send className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-lg">Workspace Tidak Aktif</h3>
          <p className="text-muted-foreground mt-1 text-sm">Pilih workspace organisasi aktif di sidebar.</p>
        </div>
      )}
    </div>
  )
}
