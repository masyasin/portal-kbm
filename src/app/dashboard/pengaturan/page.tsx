import { Settings } from "lucide-react"

export default function DashboardPengaturanPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight flex items-center gap-2">
          <Settings className="h-7 w-7 text-primary" />
          Pengaturan <span className="text-aurora">Akun</span> Pribadi
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Ubah informasi profil pribadi, pasang foto profil (avatar), atau ganti password masuk akun Anda.
        </p>
      </div>

      <div className="glass-card gradient-border rounded-2xl p-6">
        <span className="inline-flex items-center rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary-foreground">
          Keamanan
        </span>
        <h3 className="font-heading font-bold text-lg mt-3">Keamanan & Informasi Akun</h3>
        <p className="text-muted-foreground text-sm mt-1 mb-4">
          Pastikan password Anda kuat dan data NIM serta angkatan terisi secara benar demi validitas voting Pemira.
        </p>
        <div className="text-center py-12 text-muted-foreground text-sm border border-dashed border-primary/20 rounded-xl">
          Pengaturan data profil pribadi kemahasiswaan.
        </div>
      </div>
    </div>
  )
}
