"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { markNotificationRead, markAllNotificationsRead } from "@/server/actions/notification"
import { Bell, BellOff, CheckCheck, Loader2 } from "lucide-react"

interface NotificationItem {
  id: string
  title: string
  body: string | null
  link: string | null
  type: string
  read: boolean
  createdAt: string
}

export default function NotifikasiClient({ initialNotifications }: { initialNotifications: NotificationItem[] }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const unreadCount = initialNotifications.filter((n) => !n.read).length

  const handleMarkAll = async () => {
    setBusy(true)
    try {
      await markAllNotificationsRead()
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  const handleClick = async (n: NotificationItem) => {
    if (!n.read) await markNotificationRead(n.id)
    router.refresh()
  }

  if (initialNotifications.length === 0) {
    return (
      <div className="glass-card gradient-border rounded-2xl p-12 text-center">
        <BellOff className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h3 className="font-heading font-bold text-lg">Belum Ada Notifikasi</h3>
        <p className="text-muted-foreground text-sm mt-1">Notifikasi baru akan muncul di sini.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center glass-card gradient-border p-4 rounded-2xl">
        <span className="text-sm font-medium text-muted-foreground">
          {unreadCount} belum dibaca dari {initialNotifications.length}
        </span>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAll}
            disabled={busy}
            className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-semibold hover:bg-muted gap-1.5 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCheck className="h-4 w-4" />}
            Tandai semua dibaca
          </button>
        )}
      </div>

      <div className="space-y-2">
        {initialNotifications.map((n) => {
          const inner = (
            <div
              className={`glass-card gradient-border rounded-xl p-4 flex items-start gap-3 transition-all ${n.read ? "opacity-70" : "border-primary/30"}`}
            >
              <div className={`h-9 w-9 shrink-0 rounded-lg flex items-center justify-center ${n.read ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"}`}>
                <Bell className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-foreground">{n.title}</h4>
                  {!n.read && <span className="h-2 w-2 rounded-full bg-primary shrink-0" />}
                </div>
                {n.body && <p className="text-xs text-muted-foreground mt-0.5">{n.body}</p>}
                <p className="text-[11px] text-muted-foreground mt-1">
                  {new Date(n.createdAt).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          )
          return n.link ? (
            <Link key={n.id} href={n.link} onClick={() => handleClick(n)} className="block">
              {inner}
            </Link>
          ) : (
            <button key={n.id} onClick={() => handleClick(n)} className="block w-full text-left">
              {inner}
            </button>
          )
        })}
      </div>
    </div>
  )
}
