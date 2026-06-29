"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { saveIntegration, testTelegram, testEmail } from "@/server/actions/integration"
import { Loader2, CheckCircle, AlertCircle, Send, Mail } from "lucide-react"

interface IntegrationData {
  telegramEnabled: boolean
  telegramBotToken: string | null
  telegramChatId: string | null
  emailEnabled: boolean
  notifyEmail: string | null
}

export default function IntegrasiClient({ initialData }: { initialData: IntegrationData | null }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testingMail, setTestingMail] = useState(false)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)

  const [telegramEnabled, setTelegramEnabled] = useState(initialData?.telegramEnabled ?? false)
  const [emailEnabled, setEmailEnabled] = useState(initialData?.emailEnabled ?? false)

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    const fd = new FormData(e.currentTarget)
    try {
      const res = await saveIntegration(fd)
      setMessage({ success: res.success, text: res.message })
      if (res.success) router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const handleTest = async () => {
    setTesting(true)
    setMessage(null)
    try {
      const res = await testTelegram()
      setMessage({ success: res.success, text: res.message })
    } finally {
      setTesting(false)
    }
  }

  const handleTestMail = async () => {
    setTestingMail(true)
    setMessage(null)
    try {
      const res = await testEmail()
      setMessage({ success: res.success, text: res.message })
    } finally {
      setTestingMail(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {message && (
        <div className={`p-4 rounded-xl border flex items-start gap-2.5 ${message.success ? "bg-emerald-50/20 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-destructive/5 border-destructive/20 text-destructive"}`}>
          {message.success ? <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" /> : <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />}
          <span className="text-sm font-semibold">{message.text}</span>
        </div>
      )}

      {/* Telegram */}
      <div className="glass-card gradient-border rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading font-bold text-lg">Telegram Bot</h3>
            <p className="text-muted-foreground text-sm">Auto-broadcast berita yang dipublikasikan ke channel/grup Telegram.</p>
          </div>
          <label className="inline-flex items-center cursor-pointer">
            <input type="checkbox" name="telegramEnabled" checked={telegramEnabled} onChange={(e) => setTelegramEnabled(e.target.checked)} className="sr-only peer" />
            <span className="w-11 h-6 bg-muted rounded-full peer peer-checked:bg-primary relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:h-5 after:w-5 after:rounded-full after:transition-all peer-checked:after:translate-x-5" />
          </label>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Bot Token</label>
            <input name="telegramBotToken" type="text" defaultValue={initialData?.telegramBotToken ?? ""} placeholder="123456:ABC-DEF..." className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            <p className="text-[11px] text-muted-foreground mt-1">Dapatkan dari @BotFather di Telegram.</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Chat ID / Channel ID</label>
            <input name="telegramChatId" type="text" defaultValue={initialData?.telegramChatId ?? ""} placeholder="@namachannel atau -100xxxx" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
        </div>

        {initialData?.telegramEnabled && (
          <button type="button" onClick={handleTest} disabled={testing} className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-semibold hover:bg-muted gap-1.5 disabled:opacity-50">
            {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Kirim Pesan Uji
          </button>
        )}
      </div>

      {/* Email */}
      <div className="glass-card gradient-border rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading font-bold text-lg">Notifikasi Email</h3>
            <p className="text-muted-foreground text-sm">Alamat email tujuan untuk ringkasan aktivitas (memerlukan konfigurasi SMTP server).</p>
          </div>
          <label className="inline-flex items-center cursor-pointer">
            <input type="checkbox" name="emailEnabled" checked={emailEnabled} onChange={(e) => setEmailEnabled(e.target.checked)} className="sr-only peer" />
            <span className="w-11 h-6 bg-muted rounded-full peer peer-checked:bg-primary relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:h-5 after:w-5 after:rounded-full after:transition-all peer-checked:after:translate-x-5" />
          </label>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Email Tujuan</label>
          <input name="notifyEmail" type="email" defaultValue={initialData?.notifyEmail ?? ""} placeholder="ormawa@raharja.ac.id" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
        </div>

        {initialData?.emailEnabled && (
          <button type="button" onClick={handleTestMail} disabled={testingMail} className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-semibold hover:bg-muted gap-1.5 disabled:opacity-50">
            {testingMail ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            Kirim Email Uji
          </button>
        )}
        <p className="text-[11px] text-muted-foreground">
          Membutuhkan konfigurasi SMTP server di environment (.env): SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM.
        </p>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="h-10 px-6 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-semibold text-primary-foreground shadow hover:glow-primary disabled:opacity-50 gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Simpan Pengaturan
        </button>
      </div>
    </form>
  )
}
