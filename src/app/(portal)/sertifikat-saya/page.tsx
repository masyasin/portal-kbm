import Link from "next/link"
import PortalNavbar from "../navbar"
import PortalFooter from "../footer"
import { Award, CheckCircle, ExternalLink } from "lucide-react"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"

export default async function SertifikatSayaPage() {
  const session = await auth()
  if (!session?.user) {
    redirect("/login?callbackUrl=/sertifikat-saya")
  }

  const userId = (session.user as any).id
  const userNim = (session.user as any).nim as string | undefined

  // Sertifikat milik user: ter-link via userId ATAU cocok NIM
  const certificates = await prisma.certificate.findMany({
    where: {
      OR: [{ recipientUserId: userId }, ...(userNim ? [{ recipientNim: userNim }] : [])],
    },
    include: { organization: { select: { name: true } } },
    orderBy: { issuedAt: "desc" },
  })

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000"

  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[300px] bg-gradient-to-b from-primary/5 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />

      <PortalNavbar />

      <main className="flex-1 pb-32 container mx-auto px-4 max-w-4xl pt-12">
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <Award className="h-8 w-8 text-primary" />
            Sertifikat <span className="text-aurora">Saya</span>
          </h1>
          <p className="text-muted-foreground mt-2">
            Kumpulan e-sertifikat yang Anda peroleh dari kegiatan organisasi kemahasiswaan Universitas Raharja.
          </p>
        </div>

        <section>
          <h2 className="font-heading text-xl font-bold flex items-center gap-2 mb-4">
            <CheckCircle className="h-5 w-5 text-emerald-500" /> Sertifikat Terverifikasi ({certificates.length})
          </h2>

          {certificates.length === 0 ? (
            <div className="glass-card gradient-border rounded-2xl border-dashed p-12 text-center shadow-sm">
              <Award className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground font-medium">Anda belum memiliki sertifikat.</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                Sertifikat akan muncul di sini ketika organisasi menerbitkannya menggunakan NIM Anda.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {certificates.map((c) => (
                <div key={c.id} className="glass-card gradient-border rounded-2xl p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-secondary-foreground bg-secondary/10 border border-secondary/30 px-2 py-0.5 rounded-full">
                      {c.role || "Sertifikat"}
                    </span>
                    <h3 className="font-heading font-extrabold text-foreground mt-2 leading-snug">{c.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">Penerbit: {c.organization.name}</p>
                    <code className="text-[11px] font-bold text-primary mt-2 block">{c.code}</code>
                  </div>
                  <a
                    href={`http://${rootDomain}/cek-sertifikat/${c.code}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-primary text-primary text-xs font-bold hover:bg-primary/5 gap-1.5 transition-colors"
                  >
                    Lihat & Verifikasi <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <PortalFooter />
    </div>
  )
}
