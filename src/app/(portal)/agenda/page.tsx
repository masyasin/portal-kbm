import { prisma } from "@/lib/prisma"
import PortalNavbar from "../navbar"
import PortalFooter from "../footer"
import { Calendar, MapPin, Clock } from "lucide-react"

export default async function PublicAgendaPage() {
  // Ambil semua event/agenda kemahasiswaan
  const events = await prisma.event.findMany({
    include: {
      organization: true
    },
    orderBy: {
      date: "asc"
    }
  })

  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-primary/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-40 left-1/4 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-80 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-60 right-1/3 w-80 h-80 rounded-full bg-secondary/5 blur-3xl pointer-events-none -z-10" />

      {/* Shared Portal Navbar */}
      <PortalNavbar />

      {/* Hero */}
      <section className="aurora-bg relative py-20 text-center max-w-4xl mx-auto px-4 space-y-6">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          Kalender Kegiatan KBM
        </div>
        <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-none">
          Agenda Kegiatan <span className="text-aurora">Kampus</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg leading-relaxed max-w-2xl mx-auto font-medium">
          Daftar rapat kerja, pelantikan pengurus, seminar nasional, perlombaan akademik, dan program kerja kemahasiswaan mendatang se-Universitas Raharja.
        </p>
      </section>

      {/* Events Grid */}
      <main className="flex-1 pb-32 container mx-auto px-4 max-w-4xl">
        {events.length === 0 ? (
          <div className="glass-card gradient-border text-center py-20 rounded-2xl max-w-md mx-auto">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-heading font-bold text-lg">Belum Ada Agenda</h3>
            <p className="text-muted-foreground text-xs mt-1">Saat ini belum ada jadwal kegiatan mendatang dari ormawa.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {events.map((event: any) => (
              <div
                key={event.id}
                className="group relative glass-card gradient-border rounded-2xl p-6 hover:-translate-y-1 hover:glow-primary transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <span className="text-[9px] font-extrabold text-secondary-foreground bg-secondary/10 border border-secondary/30 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    {event.organization.name}
                  </span>

                  <h3 className="font-heading font-extrabold text-lg text-foreground mt-4 leading-snug group-hover:text-primary transition-colors">
                    {event.title}
                  </h3>
                  
                  <p className="text-xs text-muted-foreground mt-3 leading-relaxed line-clamp-3 font-medium">
                    {event.description || "Tidak ada rincian deskripsi kegiatan."}
                  </p>
                </div>

                <div className="border-t border-border/40 mt-6 pt-4 space-y-2 text-xs text-muted-foreground font-bold">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary shrink-0" />
                    <span>{new Date(event.date).toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })} WIB</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary shrink-0" />
                    <span className="truncate">{event.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <PortalFooter />
    </div>
  )
}
