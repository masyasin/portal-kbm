import { auth } from "@/lib/auth"
import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { getActiveOrgId } from "@/lib/workspace"
import { 
  Vote, 
  UserCheck, 
  FileSpreadsheet,
  FileText,
  Calendar,
  Layers
} from "lucide-react"

export default async function DashboardPage() {
  const session = await auth()
  const user = session?.user
  if (!session || !user) return null

  const userId = (session.user as any).id
  const userNim = (session.user as any).nim

  // 1. Dapatkan workspace organisasi aktif
  const activeOrgId = await getActiveOrgId(userId)
  const activeOrg = activeOrgId 
    ? await prisma.organization.findUnique({ where: { id: activeOrgId } })
    : null

  // 2. Fetch total postingan & kegiatan khusus untuk organisasi aktif ini (Workspace Scoping!)
  const totalPosts = activeOrgId 
    ? await prisma.post.count({ where: { organizationId: activeOrgId } })
    : 0

  const totalEvents = activeOrgId
    ? await prisma.event.count({ where: { organizationId: activeOrgId } })
    : 0

  // 3. Fetch count of students in Buku Induk (Global)
  const totalStudents = await prisma.student.count()

  // 4. Fetch active elections
  const totalElections = await prisma.election.count({
    where: {
      status: {
        in: ["OPEN", "SCHEDULED"]
      }
    }
  })

  // Check if current user is in Student (Buku Induk)
  const isVoterRegistered = userNim ? await prisma.student.findUnique({
    where: { nim: userNim }
  }) : null

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <div className="aurora-bg glass-card gradient-border rounded-2xl p-6 md:p-8">
        <div className="inline-flex items-center gap-2 text-xs font-semibold mb-2 uppercase tracking-wider rounded-full border border-secondary/30 bg-secondary/10 text-secondary-foreground px-3 py-1">
          <Layers className="h-3.5 w-3.5" />
          Workspace: {activeOrg?.name || "Global Mahasiswa"}
        </div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
          Selamat Datang kembali, <span className="text-aurora">{user?.name || "Mahasiswa"}</span>!
        </h1>
        <p className="text-muted-foreground mt-2 text-sm md:text-base max-w-2xl">
          {activeOrg 
            ? `Anda sedang mengelola workspace ${activeOrg.name}. Tulis berita, kelola agenda kegiatan, atau tinjau review draf khusus organisasi ini.`
            : "Anda dapat memantau pemilihan umum raya, melakukan import Buku Induk, dan mengelola profil kemahasiswaan Anda."}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Status DPT */}
        <div className="glass-card gradient-border rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-muted-foreground">Status DPT Anda</h3>
            <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${isVoterRegistered ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400" : "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400"}`}>
              <UserCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="font-heading text-lg font-bold">
              {isVoterRegistered ? "Terdaftar di Buku Induk" : "Belum Terdaftar"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {isVoterRegistered 
                ? `NIM Anda terverifikasi di ${isVoterRegistered.jurusan}` 
                : "Silakan hubungi KPU Mahasiswa untuk sinkronisasi NIM Anda"}
            </p>
          </div>
        </div>

        {/* Pemilu Aktif */}
        <div className="glass-card gradient-border rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-muted-foreground">Pemilu Aktif</h3>
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Vote className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-aurora font-heading text-3xl font-extrabold">{totalElections}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Pemilihan Raya Mahasiswa yang sedang berlangsung/dijadwalkan
            </p>
            {totalElections > 0 && (
              <Link href="/dashboard/pemilu" className="text-xs text-primary font-semibold hover:underline block mt-2">
                Akses Bilik Suara &rarr;
              </Link>
            )}
          </div>
        </div>

        {/* Buku Induk Mahasiswa */}
        <div className="glass-card gradient-border rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-muted-foreground">Buku Induk Mahasiswa</h3>
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-aurora font-heading text-3xl font-extrabold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Total mahasiswa terdaftar dalam database pemilih
            </p>
            <Link href="/dashboard/import-mahasiswa" className="text-xs text-primary font-semibold hover:underline block mt-2">
              Import CSV Buku Induk &rarr;
            </Link>
          </div>
        </div>

        {/* Postingan Workspace */}
        {activeOrgId && (
          <div className="glass-card gradient-border rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-muted-foreground">Berita & Blog Workspace</h3>
              <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <FileText className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-aurora font-heading text-3xl font-extrabold">{totalPosts}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Postingan yang terbit/draf di workspace ini
              </p>
              <Link href="/dashboard/berita" className="text-xs text-primary font-semibold hover:underline block mt-2">
                Kelola Postingan &rarr;
              </Link>
            </div>
          </div>
        )}

        {/* Agenda Workspace */}
        {activeOrgId && (
          <div className="glass-card gradient-border rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-muted-foreground">Agenda Kegiatan Workspace</h3>
              <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <Calendar className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-aurora font-heading text-3xl font-extrabold">{totalEvents}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Agenda kegiatan terdaftar di workspace ini
              </p>
              <Link href="/dashboard/agenda" className="text-xs text-primary font-semibold hover:underline block mt-2">
                Kelola Agenda &rarr;
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
