"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { registerAlumni } from "@/server/actions/alumni"
import { Loader2, CheckCircle, AlertCircle, GraduationCap } from "lucide-react"

export default function AlumniRegisterClient() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    const fd = new FormData(e.currentTarget)
    try {
      const res = await registerAlumni(fd)
      setMessage({ success: res.success, text: res.message })
      if (res.success) {
        setOpen(false)
        router.refresh()
      }
    } catch {
      setMessage({ success: false, text: "Gagal mendaftar." })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="glass-card gradient-border rounded-2xl p-6 hover:glow-primary transition-all duration-300">
      {message && (
        <div className={`mb-4 p-3 rounded-xl border flex items-start gap-2.5 ${message.success ? "bg-emerald-50/20 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-destructive/5 border-destructive/20 text-destructive"}`}>
          {message.success ? <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" /> : <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />}
          <span className="text-sm font-semibold">{message.text}</span>
        </div>
      )}

      {!open ? (
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div>
            <h3 className="font-heading font-bold text-lg flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" /> Apakah Anda Alumni Raharja?
            </h3>
            <p className="text-muted-foreground text-sm mt-1">Daftarkan diri Anda untuk bergabung ke jejaring alumni resmi.</p>
          </div>
          <button onClick={() => setOpen(true)} className="h-10 px-6 rounded-md bg-primary text-sm font-semibold text-primary-foreground shadow hover:bg-primary/90 transition-all shrink-0">
            Daftar Alumni
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <h3 className="font-heading font-bold text-lg">Formulir Pendaftaran Alumni</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Nama Lengkap</label>
              <input name="name" required className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">NIM</label>
              <input name="nim" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Jurusan</label>
              <input name="jurusan" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Angkatan</label>
              <input name="angkatan" placeholder="mis. 2018" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Tahun Lulus</label>
              <input name="graduationYear" placeholder="mis. 2022" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Pekerjaan Saat Ini</label>
              <input name="currentJob" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Instansi/Perusahaan</label>
              <input name="company" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input name="email" type="email" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1.5">LinkedIn (opsional)</label>
              <input name="linkedin" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1.5">Bio Singkat (opsional)</label>
              <textarea name="bio" rows={2} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => setOpen(false)} className="h-10 px-4 inline-flex items-center justify-center rounded-md border border-input bg-background text-sm font-semibold hover:bg-muted">Batal</button>
            <button type="submit" disabled={loading} className="h-10 px-6 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-semibold text-primary-foreground shadow hover:glow-primary disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Kirim Pendaftaran"}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
