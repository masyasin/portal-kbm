"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createEvent, deleteEvent } from "@/server/actions/event"
import { 
  Calendar, 
  Plus, 
  MapPin, 
  Trash2, 
  Loader2, 
  CheckCircle,
  AlertCircle,
  Clock
} from "lucide-react"

interface Organization {
  id: string
  name: string
  slug: string
}

interface Event {
  id: string
  title: string
  description: string | null
  date: Date
  location: string
  organization: {
    name: string
  }
}

interface AgendaClientProps {
  orgs: Organization[]
  initialEvents: Event[]
}

export default function AgendaClient({ orgs, initialEvents }: AgendaClientProps) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)

  // Form states
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState("")
  const [location, setLocation] = useState("")
  const [orgId, setOrgId] = useState(orgs[0]?.id || "")

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orgId) return

    setLoading(true)
    setMessage(null)

    const formData = new FormData()
    formData.append("title", title)
    formData.append("description", description)
    formData.append("date", date)
    formData.append("location", location)
    formData.append("organizationId", orgId)

    try {
      const res = await createEvent(formData)
      if (res.success) {
        setMessage({ success: true, text: res.message })
        setShowForm(false)
        setTitle("")
        setDescription("")
        setDate("")
        setLocation("")
        router.refresh()
      } else {
        setMessage({ success: false, text: res.message })
      }
    } catch (err) {
      console.error(err)
      setMessage({ success: false, text: "Gagal membuat agenda kegiatan." })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus agenda kegiatan ini?")) return
    setActionLoadingId(eventId)
    setMessage(null)

    try {
      const res = await deleteEvent(eventId)
      if (res.success) {
        setMessage({ success: true, text: res.message })
        router.refresh()
      } else {
        setMessage({ success: false, text: res.message })
      }
    } catch (err) {
      console.error(err)
      setMessage({ success: false, text: "Gagal menghapus agenda kegiatan." })
    } finally {
      setActionLoadingId(null)
    }
  }

  return (
    <div className="space-y-6">
      {message && (
        <div className={`p-4 rounded-xl border flex items-start gap-2.5 ${message.success ? "bg-emerald-50/20 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-destructive/5 border-destructive/20 text-destructive"}`}>
          {message.success ? (
            <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          )}
          <span className="text-sm font-semibold">{message.text}</span>
        </div>
      )}

      {/* Control bar */}
      <div className="flex justify-between items-center glass-card gradient-border p-4 rounded-2xl">
        <span className="text-sm font-medium text-muted-foreground">
          Total Agenda: {initialEvents.length}
        </span>

        {orgs.length > 0 ? (
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex h-9 items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 px-4 text-sm font-semibold text-primary-foreground shadow transition-all hover:bg-primary/90 hover:glow-primary gap-1.5"
          >
            <Plus className="h-4 w-4" />
            Tambah Agenda
          </button>
        ) : (
          <span className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/20 px-3 py-1.5 rounded-lg border border-amber-500/20 font-medium">
            Hanya Pengurus Organisasi yang bisa menambah agenda
          </span>
        )}
      </div>

      {/* Form Card */}
      {showForm && (
        <div className="glass-card gradient-border rounded-2xl p-6 shadow-md space-y-4">
          <h3 className="text-lg font-heading font-extrabold text-foreground"><span className="text-aurora">Agenda</span> Kegiatan Baru</h3>
          <form onSubmit={handleCreateEvent} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Judul Kegiatan</label>
                <input
                  type="text"
                  required
                  placeholder="Nama kegiatan (misal: Rapat Kerja)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Organisasi Penyelenggara</label>
                <select
                  value={orgId}
                  onChange={(e) => setOrgId(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {orgs.map((o) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Tanggal & Waktu</label>
                <input
                  type="datetime-local"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Lokasi Kegiatan</label>
                <input
                  type="text"
                  required
                  placeholder="Tempat kegiatan (misal: Aula Utama)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Deskripsi Kegiatan</label>
              <textarea
                rows={4}
                placeholder="Detail informasi agenda kegiatan..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="h-10 px-4 inline-flex items-center justify-center rounded-md border border-input bg-background text-sm font-semibold transition-all hover:bg-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-10 px-6 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-semibold text-primary-foreground shadow hover:bg-primary/90 hover:glow-primary transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Membuat Agenda...
                  </>
                ) : (
                  "Publikasikan Agenda"
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Agenda List */}
      {initialEvents.length === 0 ? (
        <div className="glass-card gradient-border rounded-2xl p-12 text-center shadow-sm">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-heading font-extrabold text-lg text-foreground">Belum Ada Agenda</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Mulai rencanakan dan buat agenda kegiatan ormawa pertama Anda.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {initialEvents.map((event) => (
            <div key={event.id} className="glass-card gradient-border rounded-2xl p-5 shadow-sm hover:-translate-y-0.5 hover:glow-primary transition-all duration-300 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded uppercase tracking-wider">
                    {event.organization.name}
                  </span>
                  
                  <button
                    onClick={() => handleDeleteEvent(event.id)}
                    disabled={actionLoadingId === event.id}
                    className="h-7 w-7 rounded border border-destructive/20 text-destructive hover:bg-destructive/10 transition-colors flex items-center justify-center shrink-0"
                    title="Hapus Agenda"
                  >
                    {actionLoadingId === event.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <h4 className="font-heading font-extrabold text-lg text-foreground leading-snug">{event.title}</h4>
                <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                  {event.description || "Tidak ada rincian deskripsi kegiatan."}
                </p>
              </div>

              <div className="border-t border-border pt-3 space-y-1.5 text-xs text-muted-foreground font-medium">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>{new Date(event.date).toLocaleString("id-ID")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="truncate">{event.location}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
