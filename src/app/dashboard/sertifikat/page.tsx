import { Award, Layers } from "lucide-react"
import { auth } from "@/lib/auth"
import { getActiveOrgId } from "@/lib/workspace"
import { prisma } from "@/lib/prisma"
import SertifikatClient from "./sertifikat-client"

export default async function DashboardSertifikatPage() {
  const session = await auth()
  const userId = session?.user ? (session.user as any).id : ""

  const activeOrgId = await getActiveOrgId(userId)
  const activeOrg = activeOrgId
    ? await prisma.organization.findUnique({ where: { id: activeOrgId } })
    : null

  const certificates = activeOrgId
    ? await prisma.certificate.findMany({
        where: { organizationId: activeOrgId },
        orderBy: { issuedAt: "desc" },
      })
    : []

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000"

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary-foreground mb-2 uppercase tracking-wider">
          <Layers className="h-3.5 w-3.5" />
          Workspace: {activeOrg?.name || "Global"}
        </div>
        <h1 className="text-2xl md:text-3xl font-heading font-extrabold tracking-tight flex items-center gap-2">
          <Award className="h-7 w-7 text-primary" />
          E-<span className="text-aurora">Sertifikat</span> Online
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Terbitkan e-sertifikat kegiatan dengan kode verifikasi unik yang dapat dicek publik.
        </p>
      </div>

      {activeOrg ? (
        <SertifikatClient
          rootDomain={rootDomain}
          initialCerts={JSON.parse(JSON.stringify(certificates))}
        />
      ) : (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center">
          <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-lg">Workspace Tidak Aktif</h3>
          <p className="text-muted-foreground mt-1 text-sm">Pilih workspace organisasi aktif di sidebar.</p>
        </div>
      )}
    </div>
  )
}
