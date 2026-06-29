"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createDocument, deleteDocument } from "@/server/actions/content"
import { Upload, Trash2, Loader2, CheckCircle, AlertCircle, FileText } from "lucide-react"

interface DocItem {
  id: string
  title: string
  category: string
  fileType: string | null
  fileSize: string | null
  fileUrl: string
}

function humanSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function DokumenClient({ orgSlug, initialDocs }: { orgSlug: string; initialDocs: DocItem[] }) {
  const router = useRouter()
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [actionId, setActionId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)

  const [title, setTitle] = useState("")
  const [category, setCategory] = useState("Umum")
  const [description, setDescription] = useState("")
  const [fileUrl, setFileUrl] = useState("")
  const [fileSize, setFileSize] = useState("")

  const handleUpload = async (file: File) => {
    setUploading(true)
    setMessage(null)
    const fd = new FormData()
    fd.append("file", file)
    fd.append("orgSlug", orgSlug)
    fd.append("type", "doc")
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd })
      const data = await res.json()
      if (data.success) {
        setFileUrl(data.url)
        setFileSize(humanSize(file.size))
        if (!title) setTitle(file.name.replace(/\.pdf$/i, ""))
        setMessage({ success: true, text: "Berkas terunggah. Lengkapi judul lalu simpan." })
      } else {
        setMessage({ success: false, text: data.message || "Gagal mengunggah." })
      }
    } catch {
      setMessage({ success: false, text: "Gagal mengunggah berkas." })
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fileUrl) {
      setMessage({ success: false, text: "Unggah berkas PDF terlebih dahulu." })
      return
    }
    setSaving(true)
    const fd = new FormData()
    fd.append("title", title)
    fd.append("category", category || "Umum")
    fd.append("description", description)
    fd.append("fileUrl", fileUrl)
    fd.append("fileType", "pdf")
    fd.append("fileSize", fileSize)
    try {
      const res = await createDocument(fd)
      setMessage({ success: res.success, text: res.message })
      if (res.success) {
        setTitle("")
        setDescription("")
        setCategory("Umum")
        setFileUrl("")
        setFileSize("")
        router.refresh()
      }
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus dokumen ini?")) return
    setActionId(id)
    try {
      const res = await deleteDocument(id)
      setMessage({ success: res.success, text: res.message })
      if (res.success) router.refresh()
    } finally {
      setActionId(null)
    }
  }

  return (
    <div className="space-y-6">
      {message && (
        <div className={`p-4 rounded-xl border flex items-start gap-2.5 ${message.success ? "bg-emerald-50/20 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-destructive/5 border-destructive/20 text-destructive"}`}>
          {message.success ? <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" /> : <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />}
          <span className="text-sm font-semibold">{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="glass-card gradient-border rounded-2xl p-6 shadow-md space-y-4">
        <h3 className="font-heading font-bold text-lg">Unggah Berkas Baru</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1.5">Berkas PDF (maks 5 MB)</label>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
              disabled={uploading}
              className="w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:text-sm file:font-semibold file:text-primary-foreground"
            />
            {uploading && (
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                <Loader2 className="h-3 w-3 animate-spin" /> Mengunggah...
              </p>
            )}
            {fileUrl && !uploading && (
              <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1.5">
                <CheckCircle className="h-3 w-3" /> Berkas siap ({fileSize})
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Judul Dokumen</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Kategori</label>
            <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="mis. AD/ART, LPJ, Formulir" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1.5">Deskripsi (opsional)</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={saving || uploading} className="h-10 px-6 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-semibold text-primary-foreground shadow hover:glow-primary disabled:opacity-50 gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Simpan Dokumen
          </button>
        </div>
      </form>

      {initialDocs.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm border border-dashed border-secondary/30 rounded-xl bg-secondary/5">
          Belum ada berkas terunggah di workspace ini.
        </div>
      ) : (
        <div className="grid gap-3">
          {initialDocs.map((doc) => (
            <div key={doc.id} className="glass-card gradient-border rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-heading font-bold text-sm text-foreground truncate">{doc.title}</h4>
                  <p className="text-xs text-muted-foreground">
                    {doc.category} · {[doc.fileType?.toUpperCase(), doc.fileSize].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </div>
              <button onClick={() => handleDelete(doc.id)} disabled={actionId === doc.id} className="shrink-0 inline-flex h-8 w-8 items-center justify-center rounded border border-destructive/20 text-destructive hover:bg-destructive/10">
                {actionId === doc.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
