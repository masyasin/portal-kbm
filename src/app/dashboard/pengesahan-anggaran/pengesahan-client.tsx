"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { reviewBudget } from "@/server/actions/budget"
import { formatRupiah, BUDGET_STATUS } from "@/lib/budget-format"
import { Loader2, CheckCircle, AlertCircle, ThumbsUp, ThumbsDown, RotateCcw } from "lucide-react"

interface BudgetItem {
  name: string
  qty: number
  unitPrice: number
  amount: number
}
interface Budget {
  id: string
  title: string
  period: string | null
  status: string
  totalAmount: number
  note: string | null
  description: string | null
  organization: { name: string }
  items: BudgetItem[]
}

export default function PengesahanClient({ initialBudgets }: { initialBudgets: Budget[] }) {
  const router = useRouter()
  const [actionId, setActionId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)
  const [noteFor, setNoteFor] = useState<string | null>(null)
  const [noteText, setNoteText] = useState("")

  const pending = initialBudgets.filter((b) => b.status === "DIAJUKAN")
  const processed = initialBudgets.filter((b) => b.status !== "DIAJUKAN")

  const act = async (id: string, action: "SAHKAN" | "TOLAK" | "REVISI", note?: string) => {
    setActionId(id)
    setMessage(null)
    try {
      const res = await reviewBudget(id, action, note)
      setMessage({ success: res.success, text: res.message })
      if (res.success) {
        setNoteFor(null)
        setNoteText("")
        router.refresh()
      }
    } finally {
      setActionId(null)
    }
  }

  const Card = ({ b, readonly = false }: { b: Budget; readonly?: boolean }) => {
    const meta = BUDGET_STATUS[b.status] || BUDGET_STATUS.DIAJUKAN
    return (
      <div className="glass-card gradient-border rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-heading font-extrabold text-foreground">{b.title}</h4>
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${meta.cls}`}>{meta.label}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Pengaju: {b.organization.name}{b.period ? ` · Periode ${b.period}` : ""}
            </p>
          </div>
          <span className="text-lg font-heading font-extrabold text-primary shrink-0">{formatRupiah(b.totalAmount)}</span>
        </div>

        {b.description && <p className="text-xs text-muted-foreground">{b.description}</p>}

        <div className="text-xs text-muted-foreground border-t border-border/40 pt-2 space-y-0.5">
          {b.items.map((it, idx) => (
            <div key={idx} className="flex justify-between">
              <span>{it.name} ({it.qty}×{formatRupiah(it.unitPrice)})</span>
              <span className="font-semibold">{formatRupiah(it.amount)}</span>
            </div>
          ))}
        </div>

        {b.note && <p className="text-xs text-muted-foreground italic">Catatan: {b.note}</p>}

        {!readonly && (
          <>
            {noteFor === b.id ? (
              <div className="space-y-2 border-t border-border/40 pt-3">
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  rows={2}
                  placeholder="Tulis catatan revisi/penolakan..."
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
                <div className="flex gap-2 justify-end">
                  <button onClick={() => { setNoteFor(null); setNoteText("") }} className="h-8 px-3 inline-flex items-center rounded border border-input bg-background text-xs font-semibold hover:bg-muted">Batal</button>
                  <button onClick={() => act(b.id, "REVISI", noteText)} disabled={actionId === b.id} className="h-8 px-3 inline-flex items-center rounded bg-orange-500 text-white text-xs font-bold hover:bg-orange-600 gap-1">
                    <RotateCcw className="h-3 w-3" /> Minta Revisi
                  </button>
                  <button onClick={() => act(b.id, "TOLAK", noteText)} disabled={actionId === b.id} className="h-8 px-3 inline-flex items-center rounded bg-destructive text-white text-xs font-bold hover:bg-destructive/90 gap-1">
                    <ThumbsDown className="h-3 w-3" /> Tolak
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2 justify-end border-t border-border/40 pt-3">
                <button onClick={() => setNoteFor(b.id)} className="h-8 px-3 inline-flex items-center rounded border border-input bg-background text-xs font-bold hover:bg-muted gap-1">
                  Revisi / Tolak
                </button>
                <button onClick={() => act(b.id, "SAHKAN")} disabled={actionId === b.id} className="h-8 px-3 inline-flex items-center rounded bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 gap-1">
                  {actionId === b.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <ThumbsUp className="h-3 w-3" />} Sahkan
                </button>
              </div>
            )}
          </>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {message && (
        <div className={`p-4 rounded-xl border flex items-start gap-2.5 ${message.success ? "bg-emerald-50/20 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-destructive/5 border-destructive/20 text-destructive"}`}>
          {message.success ? <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" /> : <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />}
          <span className="text-sm font-semibold">{message.text}</span>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-extrabold">Menunggu Pengesahan ({pending.length})</h2>
        {pending.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground text-sm border border-dashed rounded-lg">
            Tidak ada pengajuan RAB yang menunggu.
          </div>
        ) : (
          <div className="grid gap-4">{pending.map((b) => <Card key={b.id} b={b} />)}</div>
        )}
      </div>

      {processed.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-heading text-lg font-extrabold text-muted-foreground">Riwayat</h2>
          <div className="grid gap-4">{processed.map((b) => <Card key={b.id} b={b} readonly />)}</div>
        </div>
      )}
    </div>
  )
}
