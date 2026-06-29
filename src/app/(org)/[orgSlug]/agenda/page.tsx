import { notFound } from "next/navigation"
import { getTenantBySubdomain } from "@/lib/tenant"
import { prisma } from "@/lib/prisma"
import { CalendarDays, MapPin, Clock } from "lucide-react"

export default async function OrgAgendaPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>
}) {
  const { orgSlug } = await params
  const org = await getTenantBySubdomain(orgSlug)
  if (!org) notFound()

  const now = new Date()
  const events = await prisma.event.findMany({
    where: { organizationId: org.id },
    orderBy: { date: "asc" },
  })

  const upcoming = events.filter((e) => new Date(e.date) >= now)
  const past = events.filter((e) => new Date(e.date) < now).reverse()

  const EventCard = ({ event, dim = false }: { event: (typeof events)[number]; dim?: boolean }) => (
    <div
      className={`glass-card gradient-border rounded-2xl p-5 shadow-sm hover:-translate-y-1 hover:glow-primary transition-all duration-300 flex flex-col justify-between ${dim ? "opacity-70" : ""}`}
    >
      <div>
        <h3 className="font-heading font-bold text-lg text-foreground mb-2">{event.title}</h3>
        {event.description && (
          <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-3">{event.description}</p>
        )}
      </div>
      <div className="border-t border-border pt-3 space-y-1.5 text-xs text-muted-foreground font-semibold">
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-primary" />
          {new Date(event.date).toLocaleString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          {event.location}
        </div>
      </div>
    </div>
  )

  return (
    <main className="flex-1">
      <section className="aurora-bg relative py-14 text-center max-w-4xl mx-auto px-4 space-y-4">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-sm">
          <CalendarDays className="h-3.5 w-3.5" />
          Kalender Kegiatan
        </div>
        <h1 className="font-heading text-3xl md:text-5xl font-extrabold tracking-tight leading-none">
          Agenda <span className="text-aurora">{org.name}</span>
        </h1>
        <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto font-medium">
          Jadwal kegiatan resmi yang diselenggarakan oleh {org.name}.
        </p>
      </section>

      <div className="container mx-auto px-4 max-w-5xl pb-24 space-y-12">
        {events.length === 0 ? (
          <div className="glass-card gradient-border text-center py-16 rounded-2xl max-w-md mx-auto">
            <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-heading font-bold text-lg">Belum Ada Agenda</h3>
            <p className="text-muted-foreground text-xs mt-1">Belum ada kegiatan yang dijadwalkan.</p>
          </div>
        ) : (
          <>
            <div className="space-y-5">
              <h2 className="font-heading text-xl font-extrabold flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Akan Datang
              </h2>
              {upcoming.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-6">
                  {upcoming.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">Tidak ada agenda mendatang saat ini.</p>
              )}
            </div>

            {past.length > 0 && (
              <div className="space-y-5">
                <h2 className="font-heading text-xl font-extrabold flex items-center gap-2 text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-muted-foreground/40" /> Telah Berlalu
                </h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  {past.map((event) => (
                    <EventCard key={event.id} event={event} dim />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
