import { GraduationCap } from "lucide-react"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { hasRole } from "@/lib/rbac"
import { OrgRole } from "@prisma/client"
import AlumniAdminClient from "./alumni-admin-client"

export default async function DashboardAlumniPage() {
  const session = await auth()
  const userId = session?.user ? (session.user as any).id : ""

  const isAdmin = userId ? await hasRole(userId, [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN]) : false

  const alumni = isAdmin
    ? await prisma.alumni.findMany({ orderBy: [{ verified: "asc" }, { createdAt: "desc" }] })
    : []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-heading font-extrabold tracking-tight flex items-center gap-2">
          <GraduationCap className="h-7 w-7 text-primary" />
          Verifikasi Data <span className="text-aurora">Alumni</span>
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Tinjau dan verifikasi pendaftaran mandiri alumni Universitas Raharja.
        </p>
      </div>

      {!isAdmin ? (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center">
          <GraduationCap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-lg">Akses Terbatas</h3>
          <p className="text-muted-foreground mt-1 text-sm">Hanya admin organisasi yang dapat memverifikasi alumni.</p>
        </div>
      ) : (
        <AlumniAdminClient initialAlumni={JSON.parse(JSON.stringify(alumni))} />
      )}
    </div>
  )
}
