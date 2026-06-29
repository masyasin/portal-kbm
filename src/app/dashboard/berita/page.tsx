import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getActiveOrgId } from "@/lib/workspace"
import BeritaClient from "./berita-client"
import { FileText, Layers } from "lucide-react"

export default async function BeritaPage() {
  const session = await auth()
  if (!session || !session.user) return null

  const userId = (session.user as any).id

  // 1. Dapatkan workspace organisasi aktif
  const activeOrgId = await getActiveOrgId(userId)
  const activeOrg = activeOrgId
    ? await prisma.organization.findUnique({ where: { id: activeOrgId } })
    : null

  // 2. Ambil daftar postingan (Berita/Blog) yang terikat khusus ke organisasi aktif (Workspace Scoped!)
  const posts = activeOrgId
    ? await prisma.post.findMany({
        where: {
          organizationId: activeOrgId
        },
        include: {
          organization: true,
          author: true
        },
        orderBy: {
          createdAt: "desc"
        }
      })
    : []

  // Jadikan satu-satunya opsi organisasi untuk form adalah organisasi aktif saat ini
  const orgs = activeOrg ? [activeOrg] : []

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold mb-2 uppercase tracking-wider rounded-full border border-secondary/30 bg-secondary/10 text-secondary-foreground px-3 py-1">
          <Layers className="h-3.5 w-3.5" />
          Workspace: {activeOrg?.name || "Tidak Ada"}
        </div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <FileText className="h-7 w-7 text-primary" />
          Manajemen <span className="text-aurora">Berita</span> &amp; Blog
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Tulis berita resmi organisasi Anda atau terbitkan artikel blog mahasiswa.
        </p>
      </div>

      {activeOrg ? (
        <BeritaClient orgs={orgs} initialPosts={posts} userId={userId} />
      ) : (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-lg text-foreground">Workspace Tidak Aktif</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Silakan pilih workspace organisasi aktif di menu sidebar terlebih dahulu.
          </p>
        </div>
      )}
    </div>
  )
}
