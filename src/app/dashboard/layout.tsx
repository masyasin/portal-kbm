import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"
import WorkspaceSwitcher from "./workspace-switcher"
import {
  LayoutDashboard,
  UserPlus,
  Vote,
  LogOut,
  User,
  FileText,
  Calendar,
  ShieldCheck,
  Bell,
  Image as ImageIcon,
  CheckSquare,
  FileDown,
  Inbox,
  Users2,
  Landmark,
  CheckCircle2,
  Award,
  GraduationCap,
  BarChart3,
  Send,
  Settings
} from "lucide-react"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session || !session.user) {
    redirect("/login")
  }

  const userId = (session.user as any).id

  // 1. Ambil semua membership organisasi dari user ini
  const memberships = await prisma.membership.findMany({
    where: { userId },
    include: { org: true }
  })

  const orgs = memberships.map(m => m.org)

  // 2. Baca cookie active_org_id
  const cookieStore = await cookies()
  const activeOrgId = cookieStore.get("active_org_id")?.value

  // 3. Tentukan organisasi aktif saat ini
  let currentOrg = orgs.find(o => o.id === activeOrgId) || null
  if (!currentOrg && orgs.length > 0) {
    currentOrg = orgs[0]
  }

  // 4. Cek wewenang reviewer/admin di organisasi aktif ini
  const activeMembership = currentOrg
    ? memberships.find(m => m.orgId === currentOrg.id)
    : null
  
  const userRoleInActiveOrg = activeMembership?.role || null
  const canReview = userRoleInActiveOrg && ["SUPER_ADMIN", "ORG_ADMIN", "REVIEWER"].includes(userRoleInActiveOrg)

  // Jumlah notifikasi belum dibaca untuk indikator lonceng
  const unreadCount = await prisma.notification.count({ where: { userId, read: false } })

  return (
    <div className="aurora-bg flex min-h-screen bg-muted/30">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border/60 bg-card/80 backdrop-blur-xl relative">
        {/* Garis emas tipis di tepi atas sidebar */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-secondary/50 to-transparent pointer-events-none" />
        {/* Logo */}
        <div className="h-16 flex items-center gap-2.5 px-6 border-b border-border/60">
          <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center text-primary-foreground font-extrabold text-sm ring-1 ring-secondary/30 shadow-sm">
            R
          </span>
          <span className="font-heading font-extrabold tracking-tight bg-gradient-to-r from-primary via-emerald-500 to-secondary bg-clip-text text-transparent">
            KBM Dashboard
          </span>
        </div>

        {/* Workspace Switcher dropdown */}
        <WorkspaceSwitcher orgs={orgs} currentOrg={currentOrg} />

        {/* User Profile Card */}
        <div className="p-4 border-b border-border/60 bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-emerald-600 text-primary-foreground flex items-center justify-center font-bold ring-1 ring-secondary/30">
              {session.user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-sm font-bold text-foreground truncate">{session.user?.name}</h4>
              <p className="text-xs text-muted-foreground truncate">
                {activeMembership?.position || "Mahasiswa"}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <Link 
            href="/dashboard" 
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <LayoutDashboard className="h-4 w-4" />
            Ringkasan
          </Link>
          <Link 
            href="/dashboard/import-mahasiswa" 
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <UserPlus className="h-4 w-4" />
            Buku Induk (CSV)
          </Link>
          <Link 
            href="/dashboard/berita" 
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <FileText className="h-4 w-4" />
            Berita & Blog
          </Link>
          <Link 
            href="/dashboard/agenda" 
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <Calendar className="h-4 w-4" />
            Agenda Kegiatan
          </Link>
          
          {canReview && (
            <Link
              href="/dashboard/review"
              className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
            >
              <ShieldCheck className="h-4 w-4" />
              Antrean Review
            </Link>
          )}

          <Link
            href="/dashboard/program-kerja"
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <CheckSquare className="h-4 w-4" />
            Program Kerja
          </Link>
          <Link
            href="/dashboard/galeri"
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <ImageIcon className="h-4 w-4" />
            Galeri
          </Link>
          <Link
            href="/dashboard/dokumen"
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <FileDown className="h-4 w-4" />
            Download Center
          </Link>

          <Link
            href="/dashboard/aspirasi"
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <Inbox className="h-4 w-4" />
            Aspirasi
          </Link>
          <Link
            href="/dashboard/komunitas"
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <Users2 className="h-4 w-4" />
            Kelola Komunitas
          </Link>
          <Link
            href="/dashboard/sertifikat"
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <Award className="h-4 w-4" />
            E-Sertifikat
          </Link>
          <Link
            href="/dashboard/anggaran"
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <Landmark className="h-4 w-4" />
            Anggaran (PAE)
          </Link>
          <Link
            href="/dashboard/pengesahan-anggaran"
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <CheckCircle2 className="h-4 w-4" />
            Pengesahan (PAL)
          </Link>
          <Link
            href="/dashboard/alumni"
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <GraduationCap className="h-4 w-4" />
            Alumni
          </Link>
          <Link
            href="/dashboard/statistik"
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <BarChart3 className="h-4 w-4" />
            Statistik
          </Link>
          <Link
            href="/dashboard/integrasi"
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <Send className="h-4 w-4" />
            Integrasi
          </Link>
          <Link
            href="/dashboard/pengaturan-situs"
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <Settings className="h-4 w-4" />
            Pengaturan Situs
          </Link>

          <Link
            href="/dashboard/notifikasi"
            className="group flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <span className="flex items-center gap-3">
              <Bell className="h-4 w-4" />
              Notifikasi
            </span>
            {unreadCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>

          <Link
            href="/dashboard/pemilu"
            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-primary/8 transition-all duration-200"
          >
            <Vote className="h-4 w-4" />
            Manajemen Pemilu
          </Link>
        </nav>

        <div className="p-4 border-t border-border">
          <Link 
            href="/api/auth/signout"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-all"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header - Mobile & Global */}
        <header className="h-16 border-b border-border/60 bg-card/70 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-2 md:hidden">
            <span className="h-7 w-7 rounded-lg bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center text-primary-foreground font-bold text-sm ring-1 ring-secondary/30">
              R
            </span>
            <span className="font-heading font-extrabold text-foreground tracking-tight text-sm">
              {currentOrg?.name || "KBM"}
            </span>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <div className="text-xs hidden sm:block bg-secondary/10 text-secondary-foreground border border-secondary/20 font-semibold px-2.5 py-1 rounded-full">
              NIM: {(session.user as any).nim || "N/A"}
            </div>
            <Link
              href="/dashboard/notifikasi"
              aria-label="Notifikasi"
              className="relative h-8 w-8 rounded-full bg-muted border border-border flex items-center justify-center hover:bg-muted/70 transition-colors"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-primary text-primary-foreground text-[9px] font-bold">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
            <div className="h-8 w-8 rounded-full bg-muted border border-border flex items-center justify-center text-xs font-semibold">
              <User className="h-4 w-4" />
            </div>
          </div>
        </header>

        {/* Main Content scrollable container */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
