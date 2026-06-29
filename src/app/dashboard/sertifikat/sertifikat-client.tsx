"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { issueCertificate, deleteCertificate } from "@/server/actions/certificate"
import { Plus, Trash2, Loader2, CheckCircle, AlertCircle, Award, Copy } from "lucide-react"

interface Certificate {
  id: string
  code: string
  recipientName: string
  recipientNim: string | null
  title: string
  role: string | null
  issuedAt: string
}

export default function SertifikatClient({
  rootDomain,
  initialCerts,
}: {
  rootDomain: string
  initialCerts: Certificate[]
}) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [actionId, setActionId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)

  const [recipientName, setRecipientName] = useState("")
  const [recipientNim, setRecipientNim] = useState("")
  const [title, setTitle] = useState("")
  const [role, setRole] = useState("Peserta")
  const [eventDate, setEventDate] = useState("")

  const verifyBase = `http://${rootDomain}/cek-sertifikat`

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    const fd = new FormData()
    fd.append("recipientName", recipientName)
    fd.append("recipientNim", recipientNim)
    fd.append("title", title)
    fd.append("role", role)
    fd.append("eventDate", eventDate)
    try {
      const res = await issueCertificate(fd)
      setMessage({ success: res.success, text: res.message })
      if (res.success) {
        setShowForm(false)
        setRecipientName("")
        setRecipientNim("")
        setTitle("")
        setRole("Peserta")
        setEventDate("")
        router.refresh()
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus sertifikat ini?")) return
    setActionId(id)
    try {
      const res = await deleteCertificate(id)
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

      <div className="flex justify-between items-center glass-card gradient-border p-4 rounded-2xl">
        <span className="text-sm font-medium text-muted-foreground">Total Sertifikat: {initialCerts.length}</span>
        <button onClick={() => setShowForm(!showForm)} className="inline-flex h-9 items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 px-4 text-sm font-semibold text-primary-foreground shadow hover:glow-primary gap-1.5">
          <Plus className="h-4 w-4" /> Terbitkan Sertifikat
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="glass-card gradient-border rounded-2xl p-6 shadow-md space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Nama Penerima</label>
              <input required value={recipientName} onChange={(e) => setRecipientName(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">NIM (opsional, untuk tautan akun)</label>
              <input value={recipientNim} onChange={(e) => setRecipientNim(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1.5">Nama Kegiatan</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="mis. Seminar Nasional IT 2026" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Peran</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <option>Peserta</option>
                <option>Panitia</option>
                <option>Pemateri</option>
                <option>Juara</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Tanggal Kegiatan</label>
              <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="h-10 px-4 inline-flex items-center justify-center rounded-md border border-input bg-background text-sm font-semibold hover:bg-muted">Batal</button>
            <button type="submit" disabled={loading} className="h-10 px-6 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-semibold text-primary-foreground shadow hover:glow-primary disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Terbitkan"}
            </button>
          </div>
        </form>
      )}

      {initialCerts.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm border border-dashed border-secondary/30 rounded-xl bg-secondary/5">
          Belum ada sertifikat diterbitkan di workspace ini.
        </div>
      ) : (
        <div className="grid gap-3">
          {initialCerts.map((c) => (
            <div key={c.id} className="glass-card gradient-border rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Award className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-heading font-bold text-sm text-foreground truncate">{c.recipientName}</h4>
                  <p className="text-xs text-muted-foreground truncate">
                    {c.role ? `${c.role} · ` : ""}{c.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <code className="text-[11px] font-bold text-primary">{c.code}</code>
                    <a href={`${verifyBase}/${c.code}`} target="_blank" rel="noopener noreferrer" className="text-[11px] text-muted-foreground hover:text-primary inline-flex items-center gap-0.5">
                      <Copy className="h-3 w-3" /> cek
                    </a>
                  </div>
                </div>
              </div>
              <button onClick={() => handleDelete(c.id)} disabled={actionId === c.id} className="shrink-0 inline-flex h-8 w-8 items-center justify-center rounded border border-destructive/20 text-destructive hover:bg-destructive/10">
                {actionId === c.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
