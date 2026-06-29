import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getActiveOrgId } from "@/lib/workspace"
import AgendaClient from "./agenda-client"
import { Calendar, Layers } from "lucide-react"

export default async function AgendaPage() {
  const session = await auth()
  if (!session || !session.user) return null

  const userId = (session.user as any).id

  // 1. Dapatkan workspace organisasi aktif
  const activeOrgId = await getActiveOrgId(userId)
  const activeOrg = activeOrgId
    ? await prisma.organization.findUnique({ where: { id: activeOrgId } })
    : null

  // 2. Ambil daftar agenda/event yang terikat khusus ke organisasi aktif (Workspace Scoped!)
  const events = activeOrgId
    ? await prisma.event.findMany({
        where: {
          organizationId: activeOrgId
        },
        include: {
          organization: true
        },
        orderBy: {
          date: "asc"
        }
      })
    : []

  const orgs = activeOrg ? [activeOrg] : []

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold mb-2 uppercase tracking-wider rounded-full border border-secondary/30 bg-secondary/10 text-secondary-foreground px-3 py-1">
          <Layers className="h-3.5 w-3.5" />
          Workspace: {activeOrg?.name || "Tidak Ada"}
        </div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <Calendar className="h-7 w-7 text-primary" />
          Manajemen <span className="text-aurora">Agenda</span> Kegiatan
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Buat, ubah, atau hapus jadwal agenda kegiatan organisasi mahasiswa Anda.
        </p>
      </div>

      {activeOrg ? (
        <AgendaClient orgs={orgs} initialEvents={events} />
      ) : (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-lg text-foreground">Workspace Tidak Aktif</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Silakan pilih workspace organisasi aktif di menu sidebar terlebih dahulu.
          </p>
        </div>
      )}
    </div>
  )
}
