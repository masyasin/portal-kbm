"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createGalleryItem, deleteGalleryItem } from "@/server/actions/content"
import { Upload, Trash2, Loader2, CheckCircle, AlertCircle } from "lucide-react"

interface GalleryItem {
  id: string
  imageUrl: string
  caption: string | null
}

export default function GaleriClient({ orgSlug, initialItems }: { orgSlug: string; initialItems: GalleryItem[] }) {
  const router = useRouter()
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [actionId, setActionId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)

  const [imageUrl, setImageUrl] = useState("")
  const [caption, setCaption] = useState("")

  const handleUpload = async (file: File) => {
    setUploading(true)
    setMessage(null)
    const fd = new FormData()
    fd.append("file", file)
    fd.append("orgSlug", orgSlug)
    fd.append("type", "gallery")
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd })
      const data = await res.json()
      if (data.success) {
        setImageUrl(data.url)
        setMessage({ success: true, text: "Gambar terunggah. Tambahkan keterangan lalu simpan." })
      } else {
        setMessage({ success: false, text: data.message || "Gagal mengunggah." })
      }
    } catch {
      setMessage({ success: false, text: "Gagal mengunggah gambar." })
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!imageUrl) {
      setMessage({ success: false, text: "Unggah gambar terlebih dahulu." })
      return
    }
    setSaving(true)
    const fd = new FormData()
    fd.append("imageUrl", imageUrl)
    fd.append("caption", caption)
    try {
      const res = await createGalleryItem(fd)
      setMessage({ success: res.success, text: res.message })
      if (res.success) {
        setImageUrl("")
        setCaption("")
        router.refresh()
      }
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus foto ini?")) return
    setActionId(id)
    try {
      const res = await deleteGalleryItem(id)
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
        <h3 className="font-heading font-bold text-lg">Unggah Foto Baru</h3>
        <div className="grid md:grid-cols-2 gap-4 items-start">
          <div>
            <label className="block text-sm font-medium mb-1.5">Berkas Gambar (PNG/JPG/WEBP, maks 5 MB)</label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
              disabled={uploading}
              className="w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:text-sm file:font-semibold file:text-primary-foreground"
            />
            {uploading && (
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                <Loader2 className="h-3 w-3 animate-spin" /> Mengunggah...
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Keterangan (opsional)</label>
            <input value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
        </div>

        {imageUrl && (
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl} alt="Pratinjau" className="h-20 w-20 object-cover rounded-lg border border-border" />
            <span className="text-xs text-muted-foreground">Pratinjau gambar terunggah</span>
          </div>
        )}

        <div className="flex justify-end">
          <button type="submit" disabled={saving || uploading} className="h-10 px-6 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-semibold text-primary-foreground shadow hover:glow-primary disabled:opacity-50 gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Simpan ke Galeri
          </button>
        </div>
      </form>

      {initialItems.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm border border-dashed border-secondary/30 rounded-xl bg-secondary/5">
          Belum ada foto di workspace ini.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {initialItems.map((item) => (
            <div key={item.id} className="group relative aspect-square rounded-xl overflow-hidden border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.imageUrl} alt={item.caption || "Foto"} className="h-full w-full object-cover" />
              <button
                onClick={() => handleDelete(item.id)}
                disabled={actionId === item.id}
                className="absolute top-2 right-2 h-8 w-8 inline-flex items-center justify-center rounded-lg bg-background/80 backdrop-blur border border-destructive/20 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
              >
                {actionId === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              </button>
              {item.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 text-[11px] font-semibold text-white">
                  {item.caption}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
