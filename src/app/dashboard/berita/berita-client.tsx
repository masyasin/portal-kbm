"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { TiptapEditor } from "@/components/editor/tiptap-editor"
import { createPost, deletePost, submitForReview } from "@/server/actions/post"
import { 
  FileText, 
  Plus, 
  Trash2, 
  Send, 
  ExternalLink, 
  Loader2, 
  CheckCircle,
  AlertCircle
} from "lucide-react"

interface Organization {
  id: string
  name: string
  slug: string
}

interface Post {
  id: string
  title: string
  slug: string
  type: string
  status: string
  createdAt: Date
  rejectReason: string | null
  author: {
    name: string
  }
  organization: {
    name: string
    slug: string
  }
}

interface BeritaClientProps {
  orgs: Organization[]
  initialPosts: Post[]
  userId: string
}

export default function BeritaClient({ orgs, initialPosts, userId }: BeritaClientProps) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)

  // Form states
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [type, setType] = useState("NEWS")
  const [orgId, setOrgId] = useState(orgs[0]?.id || "")

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orgId) return

    setLoading(true)
    setMessage(null)

    const formData = new FormData()
    formData.append("title", title)
    formData.append("content", content)
    formData.append("type", type)
    formData.append("organizationId", orgId)

    try {
      const res = await createPost(formData)
      if (res.success) {
        setMessage({ success: true, text: res.message })
        setShowForm(false)
        setTitle("")
        setContent("")
        router.refresh()
      } else {
        setMessage({ success: false, text: res.message })
      }
    } catch (err) {
      console.error(err)
      setMessage({ success: false, text: "Gagal membuat postingan." })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitReview = async (postId: string) => {
    setActionLoadingId(postId)
    setMessage(null)

    try {
      const res = await submitForReview(postId)
      if (res.success) {
        setMessage({ success: true, text: res.message })
        router.refresh()
      } else {
        setMessage({ success: false, text: res.message })
      }
    } catch (err) {
      console.error(err)
      setMessage({ success: false, text: "Gagal mengajukan review." })
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleDeletePost = async (postId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus postingan ini?")) return
    setActionLoadingId(postId)
    setMessage(null)

    try {
      const res = await deletePost(postId)
      if (res.success) {
        setMessage({ success: true, text: res.message })
        router.refresh()
      } else {
        setMessage({ success: false, text: res.message })
      }
    } catch (err) {
      console.error(err)
      setMessage({ success: false, text: "Gagal menghapus postingan." })
    } finally {
      setActionLoadingId(null)
    }
  }

  return (
    <div className="space-y-6">
      {message && (
        <div className={`p-4 rounded-xl border flex items-start gap-2.5 ${message.success ? "bg-emerald-50/20 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-destructive/5 border-destructive/20 text-destructive"}`}>
          {message.success ? (
            <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          )}
          <span className="text-sm font-semibold">{message.text}</span>
        </div>
      )}

      {/* Control bar */}
      <div className="flex justify-between items-center glass-card gradient-border p-4 rounded-2xl">
        <span className="text-sm font-medium text-muted-foreground">
          Total Postingan: {initialPosts.length}
        </span>

        {orgs.length > 0 ? (
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex h-9 items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 px-4 text-sm font-semibold text-primary-foreground shadow transition-all hover:bg-primary/90 hover:glow-primary gap-1.5"
          >
            <Plus className="h-4 w-4" />
            Tulis Postingan
          </button>
        ) : (
          <span className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/20 px-3 py-1.5 rounded-lg border border-amber-500/20 font-medium">
            Hanya Pengurus Organisasi yang bisa menulis postingan
          </span>
        )}
      </div>

      {/* Form Card */}
      {showForm && (
        <div className="glass-card gradient-border rounded-2xl p-6 shadow-md space-y-4">
          <h3 className="text-lg font-heading font-extrabold text-foreground"><span className="text-aurora">Postingan</span> Baru</h3>
          <form onSubmit={handleCreatePost} className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Tipe Postingan</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="NEWS">Berita Ormawa (Langsung Terbit)</option>
                  <option value="BLOG">Blog Mahasiswa (Perlu Review)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Organisasi Penerbit</label>
                <select
                  value={orgId}
                  onChange={(e) => setOrgId(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {orgs.map((o) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="block text-sm font-medium mb-1.5">Judul Postingan</label>
                <input
                  type="text"
                  required
                  placeholder="Masukkan judul menarik..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Konten / Isi Postingan</label>
              <TiptapEditor
                value={content}
                onChange={(val) => setContent(val)}
                placeholder="Tulis konten berita atau artikel blog di sini..."
              />
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="h-10 px-4 inline-flex items-center justify-center rounded-md border border-input bg-background text-sm font-semibold transition-all hover:bg-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-10 px-6 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-semibold text-primary-foreground shadow hover:bg-primary/90 hover:glow-primary transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan Postingan"
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Post List */}
      {initialPosts.length === 0 ? (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center shadow-sm">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-heading font-extrabold text-lg text-foreground">Belum Ada Postingan</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Tulis berita atau artikel blog pertama Anda untuk dibagikan ke mahasiswa.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {initialPosts.map((post) => {
            const isDraft = post.status === "DRAFT"
            const isPending = post.status === "PENDING_REVIEW"
            const isPublished = post.status === "PUBLISHED"
            const isRejected = post.status === "REJECTED"

            const isAuthor = (post as any).authorId === userId

            return (
              <div key={post.id} className="glass-card gradient-border rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 hover:-translate-y-0.5 hover:glow-primary transition-all duration-300">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${post.type === "NEWS" ? "bg-primary/10 text-primary" : "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400"}`}>
                      {post.type}
                    </span>

                    {/* Status Badge */}
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold ${isPublished ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400" : isPending ? "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400" : isRejected ? "bg-destructive/10 text-destructive" : "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300"}`}>
                      {post.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  <h4 className="text-lg font-heading font-extrabold text-foreground leading-snug">{post.title}</h4>
                  
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground font-medium">
                    <span>Organisasi: {post.organization.name}</span>
                    <span>Penulis: {post.author.name}</span>
                    <span>Tanggal: {new Date(post.createdAt).toLocaleDateString("id-ID")}</span>
                  </div>

                  {isRejected && post.rejectReason && (
                    <p className="text-xs text-destructive bg-destructive/5 border border-destructive/10 p-2.5 rounded-lg font-medium mt-2">
                      Alasan Penolakan: {post.rejectReason}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 md:self-center">
                  {/* Action buttons */}
                  {isDraft && isAuthor && (
                    <button
                      onClick={() => handleSubmitReview(post.id)}
                      disabled={actionLoadingId === post.id}
                      className="inline-flex h-8 items-center justify-center rounded bg-amber-500 px-3 text-xs font-bold text-white shadow-sm hover:bg-amber-600 transition-all gap-1"
                    >
                      {actionLoadingId === post.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Send className="h-3 w-3" />
                      )}
                      Ajukan Review
                    </button>
                  )}

                  {isPublished && (
                    <a
                      href={`http://${post.organization.slug}.${process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000"}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center justify-center rounded border border-input bg-background px-3 text-xs font-semibold hover:bg-muted gap-1"
                    >
                      Lihat Situs
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  <button
                    onClick={() => handleDeletePost(post.id)}
                    disabled={actionLoadingId === post.id}
                    className="inline-flex h-8 w-8 items-center justify-center rounded border border-destructive/20 text-destructive hover:bg-destructive/10 transition-colors"
                    title="Hapus Postingan"
                  >
                    {actionLoadingId === post.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
