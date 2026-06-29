import { Layers } from "lucide-react"

export default function DashboardOrganisasiPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight flex items-center gap-2">
          <Layers className="h-7 w-7 text-primary" />
          Manajemen <span className="text-aurora">Organisasi</span> (Ormawa)
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Kelola direktori organisasi kemahasiswaan Universitas Raharja secara hirarkis.
        </p>
      </div>

      <div className="glass-card gradient-border rounded-2xl p-6">
        <span className="inline-flex items-center rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary-foreground">
          Subdomain
        </span>
        <h3 className="font-heading font-bold text-lg mt-3">Direktori & Pengaturan Subdomain</h3>
        <p className="text-muted-foreground text-sm mt-1 mb-4">
          Gunakan panel ini untuk mengaktifkan, menonaktifkan, atau merubah konfigurasi slug subdomain ormawa.
        </p>
        <div className="text-center py-12 text-muted-foreground text-sm border border-dashed border-primary/20 rounded-xl">
          Panel administrasi struktur organisasi dinamis terikat.
        </div>
      </div>
    </div>
  )
}
