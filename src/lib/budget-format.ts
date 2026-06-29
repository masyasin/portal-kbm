export function formatRupiah(n: number): string {
  return "Rp " + (n || 0).toLocaleString("id-ID")
}

export const BUDGET_STATUS: Record<string, { label: string; cls: string }> = {
  DRAFT: { label: "Draf", cls: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300" },
  DIAJUKAN: { label: "Diajukan", cls: "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400" },
  REVISI: { label: "Perlu Revisi", cls: "bg-orange-50 text-orange-700 dark:bg-orange-950/20 dark:text-orange-400" },
  DISAHKAN: { label: "Disahkan", cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400" },
  DITOLAK: { label: "Ditolak", cls: "bg-destructive/10 text-destructive" },
}
