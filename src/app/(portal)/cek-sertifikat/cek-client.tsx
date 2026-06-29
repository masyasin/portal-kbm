"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Search, Loader2 } from "lucide-react"

export default function CekSertifikatClient() {
  const router = useRouter()
  const [code, setCode] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const c = code.trim()
    if (!c) return
    setLoading(true)
    router.push(`/cek-sertifikat/${encodeURIComponent(c)}`)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Masukkan kode, mis. RHJ-ABCD1234XYZ9"
          className="w-full h-12 pl-12 pr-4 rounded-xl border border-input bg-background text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
      </div>
      <button
        type="submit"
        disabled={loading || !code.trim()}
        className="w-full h-12 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 glow-primary text-sm font-bold text-primary-foreground shadow hover:opacity-95 transition-all disabled:opacity-50 gap-2"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
        Verifikasi Sertifikat
      </button>
    </form>
  )
}
