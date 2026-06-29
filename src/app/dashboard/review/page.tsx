import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getActiveOrgId } from "@/lib/workspace"
import ReviewClient from "./review-client"
import { ShieldCheck, Layers } from "lucide-react"

export default async function ReviewPage() {
  const session = await auth()
  if (!session || !session.user) return null

  const userId = (session.user as any).id

  // 1. Dapatkan workspace organisasi aktif
  const activeOrgId = await getActiveOrgId(userId)
  const activeOrg = activeOrgId
    ? await prisma.organization.findUnique({ where: { id: activeOrgId } })
    : null

  // 2. Ambil postingan yang berstatus PENDING_REVIEW khusus untuk organisasi aktif ini (Workspace Scoped!)
  const posts = activeOrgId
    ? await prisma.post.findMany({
        where: {
          status: "PENDING_REVIEW",
          organizationId: activeOrgId
        },
        include: {
          organization: true,
          author: true
        },
        orderBy: {
          createdAt: "asc" // review yang masuk duluan diposisikan teratas
        }
      })
    : []

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold mb-2 uppercase tracking-wider rounded-full border border-secondary/30 bg-secondary/10 text-secondary-foreground px-3 py-1">
          <Layers className="h-3.5 w-3.5" />
          Workspace: {activeOrg?.name || "Tidak Ada"}
        </div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-primary" />
          Antrean <span className="text-aurora">Review</span> Editorial
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Tinjau tulisan draf blog mahasiswa sebelum diterbitkan ke publik demi menjaga mutu kualitas konten.
        </p>
      </div>

      {activeOrg ? (
        <ReviewClient initialPosts={posts} />
      ) : (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center">
          <ShieldCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-lg text-foreground">Workspace Tidak Aktif</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Silakan pilih workspace organisasi aktif di menu sidebar terlebih dahulu.
          </p>
        </div>
      )}
    </div>
  )
}
