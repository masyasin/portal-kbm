import { CheckSquare, Layers } from "lucide-react"
import { auth } from "@/lib/auth"
import { getActiveOrgId } from "@/lib/workspace"
import { prisma } from "@/lib/prisma"
import ProkerClient from "./proker-client"

export default async function DashboardProgramKerjaPage() {
  const session = await auth()
  const userId = session?.user ? (session.user as any).id : ""

  const activeOrgId = await getActiveOrgId(userId)
  const activeOrg = activeOrgId
    ? await prisma.organization.findUnique({ where: { id: activeOrgId } })
    : null

  const programs = activeOrgId
    ? await prisma.workProgram.findMany({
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
          <CheckSquare className="h-7 w-7 text-primary" />
          <span className="text-aurora">Program</span> Kerja (Proker)
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Susun rencana, target waktu, dan status pelaksanaan program kerja organisasi Anda.
        </p>
      </div>

      {activeOrg ? (
        <ProkerClient initialPrograms={JSON.parse(JSON.stringify(programs))} />
      ) : (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center">
          <CheckSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-lg">Workspace Tidak Aktif</h3>
          <p className="text-muted-foreground mt-1 text-sm">Pilih workspace organisasi aktif di sidebar.</p>
        </div>
      )}
    </div>
  )
}
