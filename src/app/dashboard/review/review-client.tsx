"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { reviewPost } from "@/server/actions/post"
import { 
  CheckCircle, 
  XCircle, 
  Loader2, 
  ShieldCheck, 
  User, 
  Calendar,
  AlertCircle
} from "lucide-react"

interface Post {
  id: string
  title: string
  content: string
  createdAt: Date
  author: {
    name: string
  }
  organization: {
    name: string
  }
}

interface ReviewClientProps {
  initialPosts: Post[]
}

export default function ReviewClient({ initialPosts }: ReviewClientProps) {
  const router = useRouter()
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)
  
  // Rejection states
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState("")

  const handleReviewAction = async (postId: string, action: "PUBLISH" | "REJECT") => {
    if (action === "REJECT" && !rejectReason.trim()) {
      alert("Harap masukkan alasan penolakan draf.")
      return
    }

    setLoadingId(postId)
    setMessage(null)

    try {
      const res = await reviewPost(postId, action, action === "REJECT" ? rejectReason : undefined)
      if (res.success) {
        setMessage({ success: true, text: res.message })
        setRejectingId(null)
        setRejectReason("")
        router.refresh()
      } else {
        setMessage({ success: false, text: res.message })
      }
    } catch (err) {
      console.error(err)
      setMessage({ success: false, text: "Gagal memproses keputusan review." })
    } finally {
      setLoadingId(null)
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

      {initialPosts.length === 0 ? (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center">
          <ShieldCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-heading font-extrabold text-lg text-foreground">Antrean Bersih</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Tidak ada draf tulisan blog mahasiswa yang menunggu review saat ini.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {initialPosts.map((post) => (
            <div key={post.id} className="glass-card gradient-border rounded-2xl p-6 flex flex-col gap-4 transition-all duration-300 hover:-translate-y-0.5 hover:glow-primary">
              <div className="border-b border-border pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-1">
                  <h3 className="font-heading font-extrabold text-lg text-foreground">{post.title}</h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground font-medium">
                    <span className="flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      Penulis: {post.author.name}
                    </span>
                    <span>Org: {post.organization.name}</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      Diajukan: {new Date(post.createdAt).toLocaleDateString("id-ID")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Content Preview */}
              <div className="bg-muted/30 border border-border rounded-lg p-4 text-sm text-foreground/80 leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap font-sans">
                {post.content}
              </div>

              {/* Review Form Options */}
              {rejectingId === post.id ? (
                <div className="border-t border-border pt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-destructive mb-1">
                      Alasan Penolakan Draf (Wajib)
                    </label>
                    <textarea
                      rows={2}
                      required
                      placeholder="Tulis alasan mengapa draf ini ditolak agar dipahami oleh penulis..."
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)} // wait, setRedirectReason is a typo! It should be setRejectReason! Let's check!
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => {
                        setRejectingId(null)
                        setRejectReason("")
                      }}
                      className="h-9 px-3 inline-flex items-center justify-center rounded border border-input bg-background text-xs font-semibold hover:bg-muted"
                    >
                      Batal
                    </button>
                    <button
                      onClick={() => handleReviewAction(post.id, "REJECT")}
                      disabled={loadingId === post.id}
                      className="h-9 px-4 inline-flex items-center justify-center rounded bg-destructive text-xs font-bold text-white shadow-sm hover:bg-destructive/90 disabled:opacity-50 gap-1.5"
                    >
                      {loadingId === post.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      Kirim Penolakan
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3 justify-end border-t border-border pt-4">
                  <button
                    onClick={() => setRejectingId(post.id)}
                    disabled={loadingId === post.id}
                    className="h-9 px-4 inline-flex items-center justify-center rounded border border-destructive/20 text-destructive text-xs font-semibold hover:bg-destructive/10 gap-1.5"
                  >
                    Tolak Draf
                  </button>
                  <button
                    onClick={() => handleReviewAction(post.id, "PUBLISH")}
                    disabled={loadingId === post.id}
                    className="h-9 px-4 inline-flex items-center justify-center rounded bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-xs font-bold text-white shadow-sm transition-all hover:scale-[1.02] disabled:opacity-50 gap-1.5"
                  >
                    {loadingId === post.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle className="h-3.5 w-3.5" />
                    )}
                    Setujui & Terbitkan
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
