"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createWorkProgram, deleteWorkProgram } from "@/server/actions/content"
import { Plus, Trash2, Loader2, CheckCircle, AlertCircle } from "lucide-react"

interface WorkProgram {
  id: string
  title: string
  description: string | null
  status: string
  period: string | null
  budget: string | null
}

const STATUS_OPTIONS = [
  { value: "PLANNED", label: "Direncanakan" },
  { value: "ONGOING", label: "Berjalan" },
  { value: "DONE", label: "Selesai" },
  { value: "CANCELLED", label: "Dibatalkan" },
]

export default function ProkerClient({ initialPrograms }: { initialPrograms: WorkProgram[] }) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [actionId, setActionId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [status, setStatus] = useState("PLANNED")
  const [period, setPeriod] = useState("")
  const [budget, setBudget] = useState("")

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    const fd = new FormData()
    fd.append("title", title)
    fd.append("description", description)
    fd.append("status", status)
    fd.append("period", period)
    fd.append("budget", budget)
    try {
      const res = await createWorkProgram(fd)
      setMessage({ success: res.success, text: res.message })
      if (res.success) {
        setShowForm(false)
        setTitle("")
        setDescription("")
        setPeriod("")
        setBudget("")
        setStatus("PLANNED")
        router.refresh()
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus program kerja ini?")) return
    setActionId(id)
    try {
      const res = await deleteWorkProgram(id)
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
        <span className="text-sm font-medium text-muted-foreground">Total Proker: {initialPrograms.length}</span>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex h-9 items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 px-4 text-sm font-semibold text-primary-foreground shadow hover:glow-primary gap-1.5"
        >
          <Plus className="h-4 w-4" /> Tambah Proker
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="glass-card gradient-border rounded-2xl p-6 shadow-md space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1.5">Judul Program Kerja</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Periode (opsional)</label>
              <input value={period} onChange={(e) => setPeriod(e.target.value)} placeholder="mis. 2025/2026" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1.5">Anggaran (opsional)</label>
              <input value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="mis. Rp 5.000.000" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1.5">Deskripsi (opsional)</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="h-10 px-4 inline-flex items-center justify-center rounded-md border border-input bg-background text-sm font-semibold hover:bg-muted">Batal</button>
            <button type="submit" disabled={loading} className="h-10 px-6 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-semibold text-primary-foreground shadow hover:glow-primary disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Simpan"}
            </button>
          </div>
        </form>
      )}

      {initialPrograms.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm border border-dashed border-secondary/30 rounded-xl bg-secondary/5">
          Belum ada program kerja di workspace ini.
        </div>
      ) : (
        <div className="grid gap-3">
          {initialPrograms.map((p) => (
            <div key={p.id} className="glass-card gradient-border rounded-2xl p-5 shadow-sm flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-heading font-extrabold text-foreground">{p.title}</h4>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-secondary/10 text-secondary-foreground">
                    {STATUS_OPTIONS.find((s) => s.value === p.status)?.label || p.status}
                  </span>
                </div>
                {p.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{p.description}</p>}
                <div className="flex gap-4 mt-2 text-xs text-muted-foreground font-medium">
                  {p.period && <span>Periode: {p.period}</span>}
                  {p.budget && <span>Anggaran: {p.budget}</span>}
                </div>
              </div>
              <button onClick={() => handleDelete(p.id)} disabled={actionId === p.id} className="shrink-0 inline-flex h-8 w-8 items-center justify-center rounded border border-destructive/20 text-destructive hover:bg-destructive/10">
                {actionId === p.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
