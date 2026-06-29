import { BarChart3, Layers, FileText, Calendar, Users2, Inbox, Award, Landmark, Images, FileDown, Building2, GraduationCap } from "lucide-react"
import { auth } from "@/lib/auth"
import { getActiveOrgId } from "@/lib/workspace"
import { prisma } from "@/lib/prisma"
import { hasRole } from "@/lib/rbac"
import { OrgRole } from "@prisma/client"

function StatCard({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: number; hint?: string }) {
  return (
    <div className="glass-card gradient-border rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-muted-foreground">{label}</h3>
        <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">{icon}</div>
      </div>
      <div className="text-aurora font-heading text-3xl font-extrabold mt-3">{value.toLocaleString("id-ID")}</div>
      {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
    </div>
  )
}

export default async function DashboardStatistikPage() {
  const session = await auth()
  const userId = session?.user ? (session.user as any).id : ""

  const activeOrgId = await getActiveOrgId(userId)
  const activeOrg = activeOrgId
    ? await prisma.organization.findUnique({ where: { id: activeOrgId } })
    : null

  const isSuperAdmin = userId ? await hasRole(userId, [OrgRole.SUPER_ADMIN]) : false

  // ── Statistik per workspace aktif ──
  let orgStats = {
    posts: 0, published: 0, pendingReview: 0, events: 0, communities: 0,
    members: 0, aspirations: 0, certificates: 0, budgets: 0, gallery: 0, documents: 0, workPrograms: 0,
  }
  if (activeOrgId) {
    const [posts, published, pendingReview, events, communities, members, aspirations, certificates, budgets, gallery, documents, workPrograms] =
      await Promise.all([
        prisma.post.count({ where: { organizationId: activeOrgId } }),
        prisma.post.count({ where: { organizationId: activeOrgId, status: "PUBLISHED" } }),
        prisma.post.count({ where: { organizationId: activeOrgId, status: "PENDING_REVIEW" } }),
        prisma.event.count({ where: { organizationId: activeOrgId } }),
        prisma.organization.count({ where: { parentId: activeOrgId, type: "KOMUNITAS" } }),
        prisma.membership.count({ where: { orgId: activeOrgId } }),
        prisma.aspiration.count({ where: { organizationId: activeOrgId } }),
        prisma.certificate.count({ where: { organizationId: activeOrgId } }),
        prisma.budget.count({ where: { organizationId: activeOrgId } }),
        prisma.galleryItem.count({ where: { organizationId: activeOrgId } }),
        prisma.document.count({ where: { organizationId: activeOrgId } }),
        prisma.workProgram.count({ where: { organizationId: activeOrgId } }),
      ])
    orgStats = { posts, published, pendingReview, events, communities, members, aspirations, certificates, budgets, gallery, documents, workPrograms }
  }

  // ── Statistik global (super admin) ──
  let globalStats: { organizations: number; users: number; students: number; elections: number; posts: number; alumni: number } | null = null
  if (isSuperAdmin) {
    const [organizations, users, students, elections, posts, alumni] = await Promise.all([
      prisma.organization.count(),
      prisma.user.count(),
      prisma.student.count(),
      prisma.election.count(),
      prisma.post.count(),
      prisma.alumni.count(),
    ])
    globalStats = { organizations, users, students, elections, posts, alumni }
  }

  const pubPct = orgStats.posts > 0 ? Math.round((orgStats.published / orgStats.posts) * 100) : 0

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold mb-2 uppercase tracking-wider rounded-full border border-secondary/30 bg-secondary/10 text-secondary-foreground px-3 py-1">
          <Layers className="h-3.5 w-3.5" />
          Workspace: {activeOrg?.name || "Global"}
        </div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <BarChart3 className="h-7 w-7 text-primary" />
          <span className="text-aurora">Statistik</span> &amp; Analitik
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Ringkasan data konten dan keterlibatan {activeOrg ? activeOrg.name : "organisasi"}.
        </p>
      </div>

      {activeOrg ? (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={<FileText className="h-4 w-4" />} label="Berita & Blog" value={orgStats.posts} hint={`${orgStats.published} terbit · ${orgStats.pendingReview} antre review`} />
            <StatCard icon={<Calendar className="h-4 w-4" />} label="Agenda" value={orgStats.events} />
            <StatCard icon={<Users2 className="h-4 w-4" />} label="Pengurus/Anggota" value={orgStats.members} />
            <StatCard icon={<Building2 className="h-4 w-4" />} label="Komunitas" value={orgStats.communities} />
            <StatCard icon={<Inbox className="h-4 w-4" />} label="Aspirasi" value={orgStats.aspirations} />
            <StatCard icon={<Award className="h-4 w-4" />} label="Sertifikat" value={orgStats.certificates} />
            <StatCard icon={<Landmark className="h-4 w-4" />} label="RAB Anggaran" value={orgStats.budgets} />
            <StatCard icon={<BarChart3 className="h-4 w-4" />} label="Program Kerja" value={orgStats.workPrograms} />
            <StatCard icon={<Images className="h-4 w-4" />} label="Foto Galeri" value={orgStats.gallery} />
            <StatCard icon={<FileDown className="h-4 w-4" />} label="Dokumen" value={orgStats.documents} />
          </div>

          {orgStats.posts > 0 && (
            <div className="glass-card gradient-border rounded-2xl p-6">
              <h3 className="font-heading font-bold text-lg mb-4">Rasio Publikasi Konten</h3>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-semibold">Terbit</span>
                <span className="font-bold text-muted-foreground">{orgStats.published}/{orgStats.posts} · {pubPct}%</span>
              </div>
              <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-primary to-emerald-600" style={{ width: `${pubPct}%` }} />
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center">
          <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-lg">Workspace Tidak Aktif</h3>
          <p className="text-muted-foreground mt-1 text-sm">Pilih workspace organisasi aktif di sidebar untuk melihat statistik.</p>
        </div>
      )}

      {globalStats && (
        <div className="space-y-4">
          <h2 className="font-heading text-lg font-extrabold flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" /> Statistik Global (Super Admin)
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard icon={<Building2 className="h-4 w-4" />} label="Total Organisasi" value={globalStats.organizations} />
            <StatCard icon={<Users2 className="h-4 w-4" />} label="Total Pengguna" value={globalStats.users} />
            <StatCard icon={<FileText className="h-4 w-4" />} label="Buku Induk (Student)" value={globalStats.students} />
            <StatCard icon={<BarChart3 className="h-4 w-4" />} label="Total Pemilu" value={globalStats.elections} />
            <StatCard icon={<FileText className="h-4 w-4" />} label="Total Postingan" value={globalStats.posts} />
            <StatCard icon={<GraduationCap className="h-4 w-4" />} label="Alumni Terdaftar" value={globalStats.alumni} />
          </div>
        </div>
      )}
    </div>
  )
}
