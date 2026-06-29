import Link from "next/link"
import PortalNavbar from "../navbar"
import PortalFooter from "../footer"
import { GraduationCap, Briefcase, Linkedin, Clock } from "lucide-react"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { safeUrl } from "@/lib/tenant"
import AlumniRegisterClient from "./register-client"

export const metadata = {
  title: "Direktori Alumni | KBM Universitas Raharja",
  description: "Jejaring dan direktori alumni Keluarga Besar Mahasiswa Universitas Raharja.",
}

export default async function PublicAlumniPage() {
  const session = await auth()

  const alumni = await prisma.alumni.findMany({
    where: { verified: true },
    orderBy: { createdAt: "desc" },
  })

  // Status pendaftaran user saat ini
  let myAlumni: { verified: boolean } | null = null
  if (session?.user) {
    const a = await prisma.alumni.findUnique({
      where: { userId: (session.user as any).id },
      select: { verified: true },
    })
    myAlumni = a
  }

  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[400px] bg-gradient-to-b from-primary/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />

      <PortalNavbar />

      <section className="aurora-bg relative py-16 text-center max-w-3xl mx-auto px-4 space-y-4">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          <GraduationCap className="h-3.5 w-3.5" />
          Jejaring Lulusan
        </div>
        <h1 className="font-heading text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-none">
          Direktori <span className="text-aurora">Alumni</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg leading-relaxed max-w-2xl mx-auto font-medium">
          Jejaring komunikasi dan direktori kelulusan alumni Keluarga Besar Mahasiswa Universitas Raharja.
        </p>
      </section>

      <main className="flex-1 pb-32 container mx-auto px-4 max-w-4xl space-y-8">
        {/* Pendaftaran mandiri */}
        {!session?.user ? (
          <div className="glass-card gradient-border rounded-2xl p-6 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div>
              <h3 className="font-heading font-bold text-lg">Apakah Anda Alumni Raharja?</h3>
              <p className="text-muted-foreground text-sm mt-1">Masuk untuk mendaftarkan diri ke jejaring alumni resmi.</p>
            </div>
            <Link href="/login?callbackUrl=/alumni" className="h-10 px-6 inline-flex items-center rounded-md bg-primary text-sm font-semibold text-primary-foreground shadow hover:bg-primary/90 transition-all shrink-0">
              Masuk untuk Daftar
            </Link>
          </div>
        ) : myAlumni ? (
          <div className="glass-card gradient-border rounded-2xl p-5 flex items-center gap-3">
            {myAlumni.verified ? (
              <>
                <GraduationCap className="h-5 w-5 text-emerald-500" />
                <span className="text-sm font-semibold text-foreground">Anda terdaftar & terverifikasi sebagai alumni. Terima kasih!</span>
              </>
            ) : (
              <>
                <Clock className="h-5 w-5 text-amber-500" />
                <span className="text-sm font-semibold text-foreground">Pendaftaran alumni Anda sedang menunggu verifikasi admin.</span>
              </>
            )}
          </div>
        ) : (
          <AlumniRegisterClient />
        )}

        {/* Direktori */}
        {alumni.length === 0 ? (
          <div className="glass-card gradient-border rounded-2xl p-12 text-center">
            <GraduationCap className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground font-medium">Belum ada alumni terverifikasi.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {alumni.map((a) => {
              const li = safeUrl(a.linkedin)
              return (
                <div key={a.id} className="glass-card gradient-border rounded-2xl p-5 shadow-sm flex gap-4">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/15 to-secondary/15 text-primary flex items-center justify-center font-bold shrink-0">
                    {a.name[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-heading font-extrabold text-foreground">{a.name}</h4>
                    <p className="text-xs text-muted-foreground">
                      {[a.jurusan, a.angkatan && `Angkatan ${a.angkatan}`, a.graduationYear && `Lulus ${a.graduationYear}`].filter(Boolean).join(" · ")}
                    </p>
                    {(a.currentJob || a.company) && (
                      <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
                        <Briefcase className="h-3.5 w-3.5 text-primary" />
                        {[a.currentJob, a.company].filter(Boolean).join(" @ ")}
                      </p>
                    )}
                    {a.bio && <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">{a.bio}</p>}
                    {li && (
                      <a href={li} target="_blank" rel="noopener noreferrer" className="text-xs text-primary font-bold inline-flex items-center gap-1 mt-2 hover:underline">
                        <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                      </a>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      <PortalFooter />
    </div>
  )
}
