"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { reviewCommunityMember } from "@/server/actions/community"
import { Loader2, CheckCircle, AlertCircle, Check, X, Users2, Clock } from "lucide-react"

interface Member {
  id: string
  status: string
  user: { name: string; nim: string | null; email: string }
}
interface Community {
  id: string
  name: string
  communityMembers: Member[]
}

export default function KelolaKomunitasClient({ initialCommunities }: { initialCommunities: Community[] }) {
  const router = useRouter()
  const [actionId, setActionId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)

  const act = async (memberId: string, action: "APPROVE" | "REJECT") => {
    setActionId(memberId)
    setMessage(null)
    try {
      const res = await reviewCommunityMember(memberId, action)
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

      {initialCommunities.map((c) => {
        const pending = c.communityMembers.filter((m) => m.status === "PENDING")
        const approved = c.communityMembers.filter((m) => m.status === "APPROVED")
        return (
          <div key={c.id} className="glass-card gradient-border rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-extrabold text-lg flex items-center gap-2">
                <Users2 className="h-5 w-5 text-primary" /> {c.name}
              </h3>
              <span className="text-xs text-muted-foreground font-semibold">
                {approved.length} anggota · {pending.length} menunggu
              </span>
            </div>

            {/* Pengajuan menunggu */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" /> Menunggu Persetujuan ({pending.length})
              </h4>
              {pending.length === 0 ? (
                <p className="text-xs text-muted-foreground py-2">Tidak ada pengajuan baru.</p>
              ) : (
                pending.map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/40 p-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{m.user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{m.user.nim || m.user.email}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button onClick={() => act(m.id, "APPROVE")} disabled={actionId === m.id} className="inline-flex h-8 px-3 items-center rounded bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 gap-1">
                        {actionId === m.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />} Setujui
                      </button>
                      <button onClick={() => act(m.id, "REJECT")} disabled={actionId === m.id} className="inline-flex h-8 px-3 items-center rounded border border-destructive/20 text-destructive text-xs font-bold hover:bg-destructive/10 gap-1">
                        <X className="h-3 w-3" /> Tolak
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Anggota aktif */}
            {approved.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Anggota Aktif ({approved.length})</h4>
                <div className="grid sm:grid-cols-2 gap-2">
                  {approved.map((m) => (
                    <div key={m.id} className="flex items-center gap-2 rounded-lg border border-border/40 p-2.5">
                      <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                        {m.user.name[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">{m.user.name}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{m.user.nim || m.user.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
