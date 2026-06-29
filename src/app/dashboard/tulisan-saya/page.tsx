import { FileText } from "lucide-react"

export default function DashboardTulisanSayaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <FileText className="h-7 w-7 text-primary" />
          <span className="text-aurora">Tulisan</span> Saya
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Kelola draf artikel blog pribadi Anda dan lihat status tinjauan editor.
        </p>
      </div>

      <div className="glass-card gradient-border rounded-2xl p-6">
        <h3 className="font-heading font-bold text-lg">Daftar Draf &amp; Artikel</h3>
        <p className="text-muted-foreground text-sm mt-1 mb-4">
          Semua artikel blog yang Anda ajukan memerlukan persetujuan KBM Reviewer sebelum tampil di publik.
        </p>
        <div className="text-center py-12 text-muted-foreground text-sm border border-dashed rounded-lg">
          Belum ada artikel pribadi yang Anda tulis.
        </div>
      </div>
    </div>
  )
}
