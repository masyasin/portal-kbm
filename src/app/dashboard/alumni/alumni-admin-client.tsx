"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { verifyAlumni, deleteAlumni } from "@/server/actions/alumni"
import { Loader2, CheckCircle, AlertCircle, ShieldCheck, ShieldOff, Trash2, Clock } from "lucide-react"

interface Alumni {
  id: string
  name: string
  nim: string | null
  jurusan: string | null
  angkatan: string | null
  graduationYear: string | null
  currentJob: string | null
  company: string | null
  email: string | null
  verified: boolean
}

export default function AlumniAdminClient({ initialAlumni }: { initialAlumni: Alumni[] }) {
  const router = useRouter()
  const [actionId, setActionId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)

  const pending = initialAlumni.filter((a) => !a.verified)
  const verified = initialAlumni.filter((a) => a.verified)

  const doVerify = async (id: string, val: boolean) => {
    setActionId(id)
    try {
      const res = await verifyAlumni(id, val)
      setMessage({ success: res.success, text: res.message })
      if (res.success) router.refresh()
    } finally {
      setActionId(null)
    }
  }
  const doDelete = async (id: string) => {
    if (!confirm("Hapus data alumni ini?")) return
    setActionId(id)
    try {
      const res = await deleteAlumni(id)
      setMessage({ success: res.success, text: res.message })
      if (res.success) router.refresh()
    } finally {
      setActionId(null)
    }
  }

  const Card = ({ a }: { a: Alumni }) => (
    <div className="glass-card gradient-border rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="font-heading font-bold text-sm text-foreground truncate">{a.name}</h4>
          {a.verified ? (
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.5 rounded">VERIFIED</span>
          ) : (
            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/20 px-1.5 py-0.5 rounded inline-flex items-center gap-1"><Clock className="h-2.5 w-2.5" /> PENDING</span>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {[a.nim, a.jurusan, a.angkatan && `Angkatan ${a.angkatan}`, a.graduationYear && `Lulus ${a.graduationYear}`].filter(Boolean).join(" · ")}
        </p>
        {(a.currentJob || a.company) && (
          <p className="text-xs text-muted-foreground mt-0.5">{[a.currentJob, a.company].filter(Boolean).join(" @ ")}</p>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {!a.verified ? (
          <button onClick={() => doVerify(a.id, true)} disabled={actionId === a.id} className="inline-flex h-8 px-3 items-center rounded bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 gap-1">
            {actionId === a.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <ShieldCheck className="h-3 w-3" />} Verifikasi
          </button>
        ) : (
          <button onClick={() => doVerify(a.id, false)} disabled={actionId === a.id} className="inline-flex h-8 px-3 items-center rounded border border-input bg-background text-xs font-bold hover:bg-muted gap-1">
            <ShieldOff className="h-3 w-3" /> Cabut
          </button>
        )}
        <button onClick={() => doDelete(a.id)} disabled={actionId === a.id} className="inline-flex h-8 w-8 items-center justify-center rounded border border-destructive/20 text-destructive hover:bg-destructive/10">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {message && (
        <div className={`p-4 rounded-xl border flex items-start gap-2.5 ${message.success ? "bg-emerald-50/20 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-destructive/5 border-destructive/20 text-destructive"}`}>
          {message.success ? <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" /> : <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />}
          <span className="text-sm font-semibold">{message.text}</span>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-extrabold">Menunggu Verifikasi ({pending.length})</h2>
        {pending.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm border border-dashed rounded-lg">Tidak ada permohonan baru.</div>
        ) : (
          <div className="grid gap-3">{pending.map((a) => <Card key={a.id} a={a} />)}</div>
        )}
      </div>

      {verified.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-heading text-lg font-extrabold text-muted-foreground">Terverifikasi ({verified.length})</h2>
          <div className="grid gap-3">{verified.map((a) => <Card key={a.id} a={a} />)}</div>
        </div>
      )}
    </div>
  )
}
