"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { setActiveWorkspace } from "@/server/actions/workspace"
import { Layers, ChevronDown, Loader2 } from "lucide-react"

interface Organization {
  id: string
  name: string
  slug: string
}

interface WorkspaceSwitcherProps {
  orgs: Organization[]
  currentOrg: Organization | null
}

export default function WorkspaceSwitcher({ orgs, currentOrg }: WorkspaceSwitcherProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleSwitch = async (orgId: string) => {
    if (orgId === currentOrg?.id) return
    setLoading(true)

    try {
      const res = await setActiveWorkspace(orgId)
      if (res.success) {
        router.refresh()
      } else {
        alert(res.message)
      }
    } catch (err) {
      console.error(err)
      alert("Gagal mengganti workspace.")
    } finally {
      setLoading(false)
    }
  }

  if (orgs.length === 0) {
    return (
      <div className="px-6 py-3 border-b border-border text-xs text-muted-foreground bg-muted/10">
        Bukan anggota ormawa
      </div>
    )
  }

  return (
    <div className="px-4 py-3 border-b border-border bg-muted/10 relative">
      <div className="flex flex-col gap-1">
        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
          Workspace Aktif
        </label>
        
        <div className="relative">
          <select
            value={currentOrg?.id || ""}
            onChange={(e) => handleSwitch(e.target.value)}
            disabled={loading}
            className="w-full h-9 rounded-xl border border-input bg-card pl-9 pr-8 text-xs font-semibold text-foreground tracking-tight transition-colors hover:border-primary/40 hover:bg-card/80 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary appearance-none cursor-pointer disabled:opacity-50"
          >
            {orgs.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </select>
          
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-primary">
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Layers className="h-3.5 w-3.5" />
            )}
          </div>
          
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
            <ChevronDown className="h-3 w-3" />
          </div>
        </div>
      </div>
    </div>
  )
}
