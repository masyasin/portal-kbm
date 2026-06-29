"use client"

import { useState } from "react"
import Link from "next/link"
import { TiptapEditor } from "@/components/editor/tiptap-editor"
import { submitStudentBlog } from "@/server/actions/post"
import { Loader2, CheckCircle, AlertCircle, Send } from "lucide-react"

interface Organization {
  id: string
  name: string
  type: string
}

interface TulisClientProps {
  orgs: Organization[]
}

export default function TulisClient({ orgs }: TulisClientProps) {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [coverImage, setCoverImage] = useState("")
  const [orgId, setOrgId] = useState(orgs[0]?.id || "")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orgId) return

    setLoading(true)
    setMessage(null)

    const formData = new FormData()
    formData.append("title", title)
    formData.append("content", content)
    formData.append("organizationId", orgId)
    if (coverImage.trim()) formData.append("coverImage", coverImage.trim())

    try {
      const res = await submitStudentBlog(formData)
      if (res.success) {
        setMessage({ success: true, text: res.message })
        setSubmitted(true)
        setTitle("")
        setContent("")
        setCoverImage("")
      } else {
        setMessage({ success: false, text: res.message })
      }
    } catch (err) {
      console.error(err)
      setMessage({ success: false, text: "Gagal mengirim tulisan." })
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="glass-card gradient-border rounded-2xl p-10 text-center space-y-4 max-w-lg mx-auto">
        <CheckCircle className="h-14 w-14 text-emerald-500 mx-auto" />
        <h3 className="font-heading font-extrabold text-xl text-foreground">Tulisan Terkirim!</h3>
        <p className="text-muted-foreground text-sm">
          {message?.text ||
            "Tulisan Anda menunggu review redaksi organisasi sebelum diterbitkan."}
        </p>
        <div className="flex gap-3 justify-center pt-2">
          <button
            onClick={() => {
              setSubmitted(false)
              setMessage(null)
            }}
            className="h-10 px-5 inline-flex items-center justify-center rounded-md border border-input bg-background text-sm font-semibold transition-all hover:bg-muted"
          >
            Tulis Lagi
          </button>
          <Link
            href="/dashboard/tulisan-saya"
            className="h-10 px-5 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-semibold text-primary-foreground shadow hover:glow-primary transition-all"
          >
            Lihat Tulisan Saya
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="glass-card gradient-border rounded-2xl p-6 md:p-8 shadow-md space-y-5">
      {message && !message.success && (
        <div className="p-4 rounded-xl border flex items-start gap-2.5 bg-destructive/5 border-destructive/20 text-destructive">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span className="text-sm font-semibold">{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Organisasi Tujuan</label>
            <select
              value={orgId}
              onChange={(e) => setOrgId(e.target.value)}
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {orgs.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-muted-foreground mt-1">
              Tulisan akan ditinjau redaksi organisasi ini.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">URL Gambar Sampul (opsional)</label>
            <input
              type="url"
              placeholder="https://..."
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1.5">Judul Tulisan</label>
            <input
              type="text"
              required
              placeholder="Masukkan judul tulisan Anda..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Isi Tulisan</label>
          <TiptapEditor
            value={content}
            onChange={(val) => setContent(val)}
            placeholder="Tuangkan ide, opini, atau esai Anda di sini..."
          />
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={loading}
            className="h-11 px-6 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-semibold text-primary-foreground shadow hover:glow-primary transition-all disabled:opacity-50 gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Mengirim...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Kirim untuk Review
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
