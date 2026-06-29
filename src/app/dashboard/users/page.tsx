import { Users } from "lucide-react"

export default function DashboardUsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <Users className="h-7 w-7 text-primary" />
          <span><span className="text-aurora">Manajemen</span> Pengguna (User Accounts)</span>
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Kelola hak akses pengguna, status akun, dan data pendaftaran mahasiswa se-kampus.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <h3 className="font-heading font-bold text-lg">Daftar Akun Pengguna</h3>
        <p className="text-muted-foreground text-sm mt-1 mb-4">
          Gunakan panel ini untuk menangguhkan akun, mengganti peran keanggotaan ormawa, atau mereset password akun bermasalah.
        </p>
        <div className="text-center py-12 text-muted-foreground text-sm border border-dashed rounded-lg">
          Data tabel akun terdaftar kemahasiswaan.
        </div>
      </div>
    </div>
  )
}
