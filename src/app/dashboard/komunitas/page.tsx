import { Users2 } from "lucide-react"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { hasRole } from "@/lib/rbac"
import { OrgRole } from "@prisma/client"
import KelolaKomunitasClient from "./kelola-client"

export default async function DashboardKomunitasPage() {
  const session = await auth()
  const userId = session?.user ? (session.user as any).id : ""

  const isSuper = userId ? await hasRole(userId, [OrgRole.SUPER_ADMIN]) : false

  // Komunitas yang dikelola: semua (super admin) atau yang user jadi ORG_ADMIN-nya
  const communities = userId
    ? isSuper
      ? await prisma.organization.findMany({
          where: { type: "KOMUNITAS" },
          include: {
            communityMembers: { include: { user: { select: { name: true, nim: true, email: true } } } },
          },
          orderBy: { name: "asc" },
        })
      : await prisma.organization.findMany({
          where: {
            type: "KOMUNITAS",
            memberships: { some: { userId, role: OrgRole.ORG_ADMIN } },
          },
          include: {
            communityMembers: { include: { user: { select: { name: true, nim: true, email: true } } } },
          },
          orderBy: { name: "asc" },
        })
    : []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-heading font-extrabold tracking-tight flex items-center gap-2">
          <Users2 className="h-7 w-7 text-primary" />
          Kelola <span className="text-aurora">Komunitas</span>
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Setujui atau tolak pengajuan anggota komunitas yang Anda kelola.
        </p>
      </div>

      {communities.length === 0 ? (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center">
          <Users2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-lg">Tidak Ada Komunitas Dikelola</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Anda belum menjadi admin komunitas mana pun.
          </p>
        </div>
      ) : (
        <KelolaKomunitasClient initialCommunities={JSON.parse(JSON.stringify(communities))} />
      )}
    </div>
  )
}
