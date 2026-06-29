"use client"

import { useState } from "react"
import { submitAspiration } from "@/server/actions/aspiration"
import { MessageSquare, Send, CheckCircle2, AlertCircle, HelpCircle } from "lucide-react"

interface Organization {
  id: string
  name: string
}

interface AspirasiClientProps {
  organizations: Organization[]
}

export default function AspirasiClient({ organizations }: AspirasiClientProps) {
  const [subject, setSubject] = useState("")
  const [content, setContent] = useState("")
  const [organizationId, setOrganizationId] = useState(organizations[0]?.id || "")
  const [isAnonymous, setIsAnonymous] = useState(false)
  
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ success: boolean; message: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setStatus(null)

    const formData = new FormData()
    formData.append("subject", subject)
    formData.append("content", content)
    formData.append("organizationId", organizationId)
    formData.append("isAnonymous", isAnonymous ? "true" : "false")

    try {
      const res = await submitAspiration(formData)
      if (res.success) {
        setStatus({ success: true, message: res.message })
        setSubject("")
        setContent("")
      } else {
        setStatus({ success: false, message: res.message })
      }
    } catch (err: any) {
      setStatus({ success: false, message: "Terjadi kesalahan sistem." })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="glass-card gradient-border rounded-2xl p-8 shadow-xl relative overflow-hidden space-y-6 aurora-bg">
        {/* Accent glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/15 rounded-full blur-2xl pointer-events-none" />

        <div className="space-y-1">
          <h2 className="text-xl font-heading font-extrabold text-foreground">Kirim <span className="text-aurora">Aspirasi</span> Baru</h2>
          <p className="text-xs text-muted-foreground">Isi form di bawah untuk melaporkan keluhan atau memberikan kritik/saran.</p>
        </div>

        {status && (
          <div className={`p-4 rounded-xl text-sm border flex items-start gap-3 transition-all ${
            status.success 
              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" 
              : "bg-destructive/10 text-destructive border-destructive/20"
          }`}>
            {status.success ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-bold">{status.success ? "Berhasil!" : "Gagal!"}</p>
              <p className="text-xs mt-0.5 opacity-90">{status.message}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Tujuan Organisasi</label>
            <select
              value={organizationId}
              onChange={(e) => setOrganizationId(e.target.value)}
              className="w-full h-11 bg-background border border-input rounded-xl px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary transition-all shadow-inner"
            >
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Subjek Laporan</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Contoh: Keluhan fasilitas lab komputer..."
              className="w-full h-11 bg-background border border-input rounded-xl px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary transition-all shadow-inner"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Detail Pengaduan</label>
            <textarea
              required
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Jelaskan secara mendalam kritik, keluhan, saran, atau ide Anda di sini..."
              className="w-full bg-background border border-input rounded-xl p-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary transition-all shadow-inner"
            />
          </div>

          <div className="flex items-center gap-3 border border-secondary/30 bg-secondary/10 p-3 rounded-xl">
            <input
              type="checkbox"
              id="anonim"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="h-4 w-4 rounded border-input text-primary focus:ring-primary cursor-pointer"
            />
            <label htmlFor="anonim" className="text-xs text-secondary-foreground font-semibold cursor-pointer select-none">
              Sembunyikan Identitas Saya (Kirim sebagai Anonim)
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 glow-primary hover:from-primary/95 hover:to-emerald-600/95 text-primary-foreground text-sm font-bold rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
          >
            <Send className="h-4 w-4" />
            {loading ? "Mengirim..." : "Kirim Aspirasi Secara Aman"}
          </button>
        </form>
      </div>
    </div>
  )
}
