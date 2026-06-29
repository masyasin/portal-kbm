"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createBudget, submitBudget, deleteBudget } from "@/server/actions/budget"
import { formatRupiah, BUDGET_STATUS } from "@/lib/budget-format"
import { Plus, Trash2, Loader2, CheckCircle, AlertCircle, Send, X } from "lucide-react"

interface BudgetItem {
  id?: string
  name: string
  qty: number
  unitPrice: number
  amount?: number
}
interface Budget {
  id: string
  title: string
  period: string | null
  status: string
  totalAmount: number
  note: string | null
  ratifier: { name: string }
  items: BudgetItem[]
}

export default function AnggaranClient({
  demaOrgs,
  initialBudgets,
}: {
  demaOrgs: { id: string; name: string }[]
  initialBudgets: Budget[]
}) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [actionId, setActionId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)

  const [title, setTitle] = useState("")
  const [period, setPeriod] = useState("")
  const [description, setDescription] = useState("")
  const [ratifierId, setRatifierId] = useState(demaOrgs[0]?.id || "")
  const [items, setItems] = useState<BudgetItem[]>([{ name: "", qty: 1, unitPrice: 0 }])

  const total = items.reduce((s, it) => s + (it.qty || 0) * (it.unitPrice || 0), 0)

  const updateItem = (i: number, patch: Partial<BudgetItem>) => {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)))
  }
  const addItem = () => setItems((prev) => [...prev, { name: "", qty: 1, unitPrice: 0 }])
  const removeItem = (i: number) => setItems((prev) => prev.filter((_, idx) => idx !== i))

  const resetForm = () => {
    setTitle("")
    setPeriod("")
    setDescription("")
    setItems([{ name: "", qty: 1, unitPrice: 0 }])
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    try {
      const res = await createBudget({
        title,
        period,
        description,
        ratifierOrganizationId: ratifierId,
        items: items.map((it) => ({ name: it.name, qty: Number(it.qty), unitPrice: Number(it.unitPrice) })),
      })
      setMessage({ success: res.success, text: res.message })
      if (res.success) {
        setShowForm(false)
        resetForm()
        router.refresh()
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitBudget = async (id: string) => {
    setActionId(id)
    try {
      const res = await submitBudget(id)
      setMessage({ success: res.success, text: res.message })
      if (res.success) router.refresh()
    } finally {
      setActionId(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus RAB ini?")) return
    setActionId(id)
    try {
      const res = await deleteBudget(id)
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
        <span className="text-sm font-medium text-muted-foreground">Total RAB: {initialBudgets.length}</span>
        {demaOrgs.length > 0 ? (
          <button onClick={() => setShowForm(!showForm)} className="inline-flex h-9 items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 px-4 text-sm font-semibold text-primary-foreground shadow hover:glow-primary gap-1.5">
            <Plus className="h-4 w-4" /> Susun RAB
          </button>
        ) : (
          <span className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/20 px-3 py-1.5 rounded-lg border border-amber-500/20 font-medium">
            Belum ada DEMA terdaftar sebagai pengesah
          </span>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="glass-card gradient-border rounded-2xl p-6 shadow-md space-y-4">
          <h3 className="font-heading font-extrabold text-lg"><span className="text-aurora">RAB</span> Baru</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1.5">Judul RAB</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Lembaga Pengesah (DEMA)</label>
              <select value={ratifierId} onChange={(e) => setRatifierId(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                {demaOrgs.map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Periode (opsional)</label>
              <input value={period} onChange={(e) => setPeriod(e.target.value)} placeholder="mis. 2025/2026" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1.5">Deskripsi (opsional)</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </div>
          </div>

          {/* Rincian item */}
          <div className="space-y-2">
            <label className="block text-sm font-medium">Rincian Anggaran</label>
            {items.map((it, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  required
                  placeholder="Nama item"
                  value={it.name}
                  onChange={(e) => updateItem(i, { name: e.target.value })}
                  className="flex-1 h-9 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
                <input
                  type="number"
                  min={1}
                  value={it.qty}
                  onChange={(e) => updateItem(i, { qty: Number(e.target.value) })}
                  className="w-16 h-9 rounded-md border border-input bg-background px-2 text-sm text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  title="Qty"
                />
                <input
                  type="number"
                  min={0}
                  value={it.unitPrice}
                  onChange={(e) => updateItem(i, { unitPrice: Number(e.target.value) })}
                  className="w-32 h-9 rounded-md border border-input bg-background px-2 text-sm text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  title="Harga satuan"
                />
                <span className="w-32 text-right text-xs font-semibold text-muted-foreground hidden sm:block">
                  {formatRupiah((it.qty || 0) * (it.unitPrice || 0))}
                </span>
                {items.length > 1 && (
                  <button type="button" onClick={() => removeItem(i)} className="h-9 w-9 inline-flex items-center justify-center rounded border border-destructive/20 text-destructive hover:bg-destructive/10">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addItem} className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">
              <Plus className="h-3.5 w-3.5" /> Tambah item
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-3">
            <span className="text-sm font-bold">Total Anggaran</span>
            <span className="text-lg font-heading font-extrabold text-primary">{formatRupiah(total)}</span>
          </div>

          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="h-10 px-4 inline-flex items-center justify-center rounded-md border border-input bg-background text-sm font-semibold hover:bg-muted">Batal</button>
            <button type="submit" disabled={loading} className="h-10 px-6 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-semibold text-primary-foreground shadow hover:glow-primary disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Simpan Draf"}
            </button>
          </div>
        </form>
      )}

      {initialBudgets.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm border border-dashed rounded-lg">
          Belum ada RAB di workspace ini.
        </div>
      ) : (
        <div className="grid gap-4">
          {initialBudgets.map((b) => {
            const meta = BUDGET_STATUS[b.status] || BUDGET_STATUS.DRAFT
            const canSubmit = b.status === "DRAFT" || b.status === "REVISI"
            const canDelete = ["DRAFT", "DITOLAK", "REVISI"].includes(b.status)
            return (
              <div key={b.id} className="glass-card gradient-border rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-heading font-extrabold text-foreground">{b.title}</h4>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${meta.cls}`}>{meta.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Pengesah: {b.ratifier.name}{b.period ? ` · Periode ${b.period}` : ""}
                    </p>
                  </div>
                  <span className="text-lg font-heading font-extrabold text-primary shrink-0">{formatRupiah(b.totalAmount)}</span>
                </div>

                <div className="text-xs text-muted-foreground border-t border-border/40 pt-2 space-y-0.5">
                  {b.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{it.name} ({it.qty}×{formatRupiah(it.unitPrice)})</span>
                      <span className="font-semibold">{formatRupiah(it.amount || it.qty * it.unitPrice)}</span>
                    </div>
                  ))}
                </div>

                {b.note && (b.status === "REVISI" || b.status === "DITOLAK") && (
                  <p className="text-xs text-orange-700 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/20 border border-orange-500/10 p-2.5 rounded-lg">
                    Catatan DEMA: {b.note}
                  </p>
                )}

                <div className="flex gap-2 justify-end">
                  {canSubmit && (
                    <button onClick={() => handleSubmitBudget(b.id)} disabled={actionId === b.id} className="inline-flex h-8 items-center justify-center rounded bg-amber-500 px-3 text-xs font-bold text-white hover:bg-amber-600 gap-1">
                      {actionId === b.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                      Ajukan ke DEMA
                    </button>
                  )}
                  {canDelete && (
                    <button onClick={() => handleDelete(b.id)} disabled={actionId === b.id} className="inline-flex h-8 w-8 items-center justify-center rounded border border-destructive/20 text-destructive hover:bg-destructive/10">
                      {actionId === b.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
