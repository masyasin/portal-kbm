import { CheckCircle2, Layers } from "lucide-react"
import { auth } from "@/lib/auth"
import { getActiveOrgId } from "@/lib/workspace"
import { prisma } from "@/lib/prisma"
import PengesahanClient from "./pengesahan-client"

export default async function DashboardPengesahanAnggaranPage() {
  const session = await auth()
  const userId = session?.user ? (session.user as any).id : ""

  const activeOrgId = await getActiveOrgId(userId)
  const activeOrg = activeOrgId
    ? await prisma.organization.findUnique({ where: { id: activeOrgId } })
    : null

  // RAB yang ditujukan ke DEMA (org aktif) sebagai pengesah
  const budgets = activeOrgId
    ? await prisma.budget.findMany({
        where: { ratifierOrganizationId: activeOrgId },
        include: { items: true, organization: { select: { name: true } } },
        orderBy: { updatedAt: "desc" },
      })
    : []

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold mb-2 uppercase tracking-wider rounded-full border border-secondary/30 bg-secondary/10 text-secondary-foreground px-3 py-1">
          <Layers className="h-3.5 w-3.5" />
          Workspace: {activeOrg?.name || "Global"}
        </div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <CheckCircle2 className="h-7 w-7 text-primary" />
          Pengesahan <span className="text-aurora">Anggaran</span> (PAL/DEMA)
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Tinjau, minta revisi, sahkan, atau tolak pengajuan RAB dari ormawa eksekutif di lingkup Anda.
        </p>
      </div>

      {activeOrg ? (
        <PengesahanClient initialBudgets={JSON.parse(JSON.stringify(budgets))} />
      ) : (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center">
          <CheckCircle2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-lg">Workspace Tidak Aktif</h3>
          <p className="text-muted-foreground mt-1 text-sm">Pilih workspace DEMA aktif di sidebar.</p>
        </div>
      )}
    </div>
  )
}
