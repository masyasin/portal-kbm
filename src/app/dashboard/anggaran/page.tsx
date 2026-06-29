import { Landmark, Layers } from "lucide-react"
import { auth } from "@/lib/auth"
import { getActiveOrgId } from "@/lib/workspace"
import { prisma } from "@/lib/prisma"
import AnggaranClient from "./anggaran-client"

export default async function DashboardAnggaranPage() {
  const session = await auth()
  const userId = session?.user ? (session.user as any).id : ""

  const activeOrgId = await getActiveOrgId(userId)
  const activeOrg = activeOrgId
    ? await prisma.organization.findUnique({ where: { id: activeOrgId } })
    : null

  const budgets = activeOrgId
    ? await prisma.budget.findMany({
        where: { organizationId: activeOrgId },
        include: { items: true, ratifier: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      })
    : []

  const demaOrgs = await prisma.organization.findMany({
    where: { type: { in: ["DEMA_UNIVERSITAS", "DEMA_FAKULTAS"] }, active: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  })

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold mb-2 uppercase tracking-wider rounded-full border border-secondary/30 bg-secondary/10 text-secondary-foreground px-3 py-1">
          <Layers className="h-3.5 w-3.5" />
          Workspace: {activeOrg?.name || "Global"}
        </div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <Landmark className="h-7 w-7 text-primary" />
          <span className="text-aurora">Anggaran</span> &amp; Keuangan PAE
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Susun Rencana Anggaran Belanja (RAB) lalu ajukan ke Dewan Mahasiswa (DEMA/PAL) untuk disahkan.
        </p>
      </div>

      {activeOrg ? (
        <AnggaranClient
          demaOrgs={demaOrgs}
          initialBudgets={JSON.parse(JSON.stringify(budgets))}
        />
      ) : (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center">
          <Landmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-lg">Workspace Tidak Aktif</h3>
          <p className="text-muted-foreground mt-1 text-sm">Pilih workspace organisasi aktif di sidebar.</p>
        </div>
      )}
    </div>
  )
}
