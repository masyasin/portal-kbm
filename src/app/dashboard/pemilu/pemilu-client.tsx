"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { castVote } from "@/server/actions/vote"
import { createElection, createCandidate, updateElectionStatus } from "@/server/actions/election"
import { 
  Vote, 
  Calendar, 
  User, 
  CheckCircle2, 
  Lock, 
  Hourglass,
  BarChart3,
  Loader2,
  ShieldCheck,
  Plus,
  UserPlus,
  Play,
  Settings
} from "lucide-react"

interface Election {
  id: string
  title: string
  opensAt: Date
  closesAt: Date
  status: string
  organizerId: string
  scopeType: string
  candidates: {
    id: string
    name: string
    photo: string | null
    vision: string | null
  }[]
}

interface VoterStatus {
  electionId: string
  hasVoted: boolean
}

interface PemiluClientProps {
  elections: Election[]
  voterStatuses: VoterStatus[]
  resultsData: Record<string, { candidateId: string; count: number }[]>
  isRegisteredDPT: boolean
  isKPUAdmin: boolean
  kpuOrgId: string | null
}

export default function PemiluClient({
  elections,
  voterStatuses,
  resultsData,
  isRegisteredDPT,
  isKPUAdmin,
  kpuOrgId
}: PemiluClientProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"voter" | "admin">(isKPUAdmin ? "admin" : "voter")
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null)
  const [activeBilikElectionId, setActiveBilikElectionId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null)

  // KPU Admin Form States
  const [showElectionForm, setShowElectionForm] = useState(false)
  const [showCandidateFormId, setShowCandidateFormId] = useState<string | null>(null)

  // Create Election Form
  const [newTitle, setNewTitle] = useState("")
  const [newScope, setNewScope] = useState("BEM_UNIVERSITAS")
  const [newOpensAt, setNewOpensAt] = useState("")
  const [newClosesAt, setNewClosesAt] = useState("")

  // Add Candidate Form
  const [candName, setCandName] = useState("")
  const [candVision, setCandVision] = useState("")

  const handleVoteSubmit = async (electionId: string) => {
    if (!selectedCandidate) return
    setLoading(true)
    setMessage(null)

    try {
      const res = await castVote(electionId, selectedCandidate)
      if (res.success) {
        setMessage({ success: true, text: res.message })
        setActiveBilikElectionId(null)
        setSelectedCandidate(null)
        router.refresh()
      } else {
        setMessage({ success: false, text: res.message })
      }
    } catch (error) {
      console.error(error)
      setMessage({ success: false, text: "Gagal mengirimkan suara karena gangguan teknis." })
    } finally {
      setLoading(false)
    }
  }

  // KPU Action handlers
  const handleCreateElection = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!kpuOrgId) return

    setLoading(true)
    setMessage(null)

    const formData = new FormData()
    formData.append("title", newTitle)
    formData.append("scopeType", newScope)
    formData.append("opensAt", newOpensAt)
    formData.append("closesAt", newClosesAt)
    formData.append("organizerId", kpuOrgId)

    try {
      const res = await createElection(formData)
      if (res.success) {
        setMessage({ success: true, text: res.message })
        setShowElectionForm(false)
        setNewTitle("")
        setNewOpensAt("")
        setNewClosesAt("")
        router.refresh()
      } else {
        setMessage({ success: false, text: res.message })
      }
    } catch (err) {
      console.error(err)
      setMessage({ success: false, text: "Gagal membuat pemilihan." })
    } finally {
      setLoading(false)
    }
  }

  const handleCreateCandidate = async (e: React.FormEvent, electionId: string) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    const formData = new FormData()
    formData.append("electionId", electionId)
    formData.append("name", candName)
    formData.append("vision", candVision)

    try {
      const res = await createCandidate(formData)
      if (res.success) {
        setMessage({ success: true, text: res.message })
        setShowCandidateFormId(null)
        setCandName("")
        setCandVision("")
        router.refresh()
      } else {
        setMessage({ success: false, text: res.message })
      }
    } catch (err) {
      console.error(err)
      setMessage({ success: false, text: "Gagal menambahkan kandidat." })
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (electionId: string, status: any) => {
    setLoading(true)
    setMessage(null)

    try {
      const res = await updateElectionStatus(electionId, status)
      if (res.success) {
        setMessage({ success: true, text: res.message })
        router.refresh()
      } else {
        setMessage({ success: false, text: res.message })
      }
    } catch (err) {
      console.error(err)
      setMessage({ success: false, text: "Gagal mengubah status pemilu." })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Tabs */}
      {isKPUAdmin && (
        <div className="flex border-b border-border gap-2">
          <button
            onClick={() => setActiveTab("voter")}
            className={`pb-2.5 px-4 text-sm font-bold border-b-2 transition-all ${activeTab === "voter" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            Bilik Suara (Voter View)
          </button>
          <button
            onClick={() => setActiveTab("admin")}
            className={`pb-2.5 px-4 text-sm font-bold border-b-2 transition-all ${activeTab === "admin" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            Panel KPU Mahasiswa (Admin View)
          </button>
        </div>
      )}

      {message && (
        <div className={`p-4 rounded-xl border flex items-start gap-2.5 ${message.success ? "bg-emerald-50/20 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-destructive/5 border-destructive/20 text-destructive"}`}>
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <span className="text-sm font-semibold">{message.text}</span>
        </div>
      )}

      {/* VOTER VIEW TAB */}
      {activeTab === "voter" && (
        <div className="space-y-8">
          {elections.length === 0 ? (
            <div className="glass-card gradient-border rounded-2xl p-12 text-center">
              <Vote className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-heading font-extrabold text-lg text-foreground">Tidak Ada Pemilu Aktif</h3>
              <p className="text-muted-foreground mt-1 text-sm">
                Saat ini belum ada pemilihan raya mahasiswa yang dijadwalkan atau berlangsung.
              </p>
            </div>
          ) : (
            <div className="grid gap-6">
              {elections.map((election) => {
                const hasVoted = voterStatuses.some(
                  (status) => status.electionId === election.id && status.hasVoted
                )
                const now = new Date()
                const isClosed = election.closesAt < now || election.status === "CLOSED"
                const isNotStarted = election.opensAt > now
                const isOpen = !isClosed && !isNotStarted && election.status === "OPEN"

                // Calculate total votes for closed elections
                const votes = resultsData[election.id] || []
                const totalVotes = votes.reduce((sum, v) => sum + v.count, 0)

                return (
                  <div key={election.id} className="glass-card gradient-border rounded-2xl overflow-hidden">
                    {/* Header Card */}
                    <div className="p-6 border-b border-border bg-muted/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h3 className="font-heading font-extrabold text-xl text-foreground">{election.title}</h3>
                        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            Mulai: {new Date(election.opensAt).toLocaleString("id-ID")}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            Selesai: {new Date(election.closesAt).toLocaleString("id-ID")}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {isClosed ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300">
                            <Lock className="h-3 w-3" />
                            Selesai / Tersegel
                          </span>
                        ) : isNotStarted ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400">
                            <Hourglass className="h-3 w-3" />
                            Dijadwalkan
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
                            <CheckCircle2 className="h-3 w-3" />
                            Sedang Berlangsung
                          </span>
                        )}

                        {hasVoted && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white shadow-sm">
                            <ShieldCheck className="h-3 w-3" />
                            Sudah Memilih
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Body Card */}
                    <div className="p-6">
                      {isOpen && isRegisteredDPT && !hasVoted && activeBilikElectionId === election.id ? (
                        <div className="space-y-6">
                          <h4 className="font-heading font-extrabold text-center text-lg text-foreground border-b border-border pb-3">
                            PILIH KANDIDAT PEMILU
                          </h4>
                          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {election.candidates.map((candidate) => (
                              <button
                                key={candidate.id}
                                type="button"
                                onClick={() => setSelectedCandidate(candidate.id)}
                                className={`rounded-xl border-2 p-5 text-center flex flex-col items-center cursor-pointer transition-all ${selectedCandidate === candidate.id ? "border-primary bg-primary/5 shadow-md scale-[1.02]" : "border-border bg-card hover:bg-muted/30"}`}
                              >
                                <div className="h-16 w-16 rounded-full bg-primary/10 text-primary flex items-center justify-center font-extrabold text-2xl mb-4 border border-primary/20">
                                  {candidate.photo ? (
                                    <img src={candidate.photo} alt={candidate.name} className="h-full w-full rounded-full object-cover" />
                                  ) : (
                                    candidate.name[0]
                                  )}
                                </div>
                                <h5 className="font-bold text-foreground text-base">{candidate.name}</h5>
                                <p className="text-xs text-muted-foreground mt-2 leading-relaxed text-center">
                                  Visi: {candidate.vision || "Tidak ada rincian visi."}
                                </p>
                              </button>
                            ))}
                          </div>

                          <div className="flex gap-3 justify-end border-t border-border pt-4">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveBilikElectionId(null)
                                setSelectedCandidate(null)
                              }}
                              className="h-10 px-4 inline-flex items-center justify-center rounded-md border border-input bg-background text-sm font-semibold transition-all hover:bg-muted"
                            >
                              Batal
                            </button>
                            <button
                              type="button"
                              disabled={!selectedCandidate || loading}
                              onClick={() => handleVoteSubmit(election.id)}
                              className="h-10 px-6 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-bold text-primary-foreground shadow shadow-primary/20 transition-all hover:scale-[1.02] disabled:opacity-50"
                            >
                              {loading ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Mengirimkan Suara...
                                </>
                              ) : (
                                "Kirim Hak Suara"
                              )}
                            </button>
                          </div>
                        </div>
                      ) : isOpen && isRegisteredDPT && !hasVoted ? (
                        <div className="text-center py-6">
                          <p className="text-muted-foreground text-sm mb-4">
                            Anda terdaftar sebagai pemilih aktif. Klik tombol di bawah ini untuk membuka bilik suara rahasia.
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveBilikElectionId(election.id)}
                            className="inline-flex h-10 items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 px-6 text-sm font-semibold text-primary-foreground shadow transition-all hover:scale-[1.02]"
                          >
                            Buka Bilik Suara
                          </button>
                        </div>
                      ) : isClosed ? (
                        /* Rekapitulasi Hasil Pemilu (CLOSED) */
                        <div className="space-y-6">
                          <h4 className="font-heading font-extrabold text-foreground text-base flex items-center gap-2">
                            <BarChart3 className="h-4 w-4 text-primary" />
                            Hasil Pemilihan Raya (Turnout: <span className="text-aurora font-heading font-extrabold">{totalVotes}</span> Suara)
                          </h4>

                          <div className="space-y-4">
                            {election.candidates.map((candidate) => {
                              const candidateVote = votes.find(v => v.candidateId === candidate.id)
                              const voteCount = candidateVote?.count || 0
                              const percentage = totalVotes > 0 ? (voteCount / totalVotes) * 100 : 0

                              return (
                                <div key={candidate.id} className="space-y-1.5">
                                  <div className="flex justify-between text-sm">
                                    <span className="font-semibold">{candidate.name}</span>
                                    <span className="text-muted-foreground font-semibold">
                                      {voteCount} Suara ({percentage.toFixed(1)}%)
                                    </span>
                                  </div>
                                  <div className="h-3 w-full bg-muted rounded-full overflow-hidden border border-border">
                                    <div 
                                      className="h-full bg-gradient-to-r from-primary to-emerald-600 transition-all duration-500"
                                      style={{ width: `${percentage}%` }}
                                    />
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          {hasVoted ? (
                            <p className="text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center justify-center gap-1.5">
                              <CheckCircle2 className="h-4 w-4" />
                              Terima kasih! Suara Anda telah tercatat secara anonim dan aman.
                            </p>
                          ) : isNotStarted ? (
                            <p className="text-amber-600 dark:text-amber-400 text-sm font-medium">
                              Pemilihan belum dibuka. Silakan kembali pada waktu yang telah dijadwalkan.
                            </p>
                          ) : (
                            <p className="text-muted-foreground text-sm">
                              Pemilu ini sedang ditangguhkan / draf.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* KPU ADMIN VIEW TAB */}
      {activeTab === "admin" && isKPUAdmin && (
        <div className="space-y-6">
          <div className="flex justify-between items-center glass-card gradient-border rounded-2xl p-4">
            <span className="text-sm font-medium text-muted-foreground">
              Pemilu Dibuat KPU: <span className="text-aurora font-heading font-extrabold">{elections.length}</span>
            </span>
            <button
              onClick={() => setShowElectionForm(!showElectionForm)}
              className="inline-flex h-9 items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 px-4 text-sm font-semibold text-primary-foreground shadow transition-all hover:scale-[1.02] gap-1.5"
            >
              <Plus className="h-4 w-4" />
              Buat Pemilu Baru
            </button>
          </div>

          {showElectionForm && (
            <div className="glass-card gradient-border rounded-2xl p-6 space-y-4">
              <h3 className="font-heading font-extrabold text-lg text-foreground">Pemilu Baru</h3>
              <form onSubmit={handleCreateElection} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1.5">Judul Pemilu</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Pemilihan Ketua BEM Universitas Raharja 2026"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">Tanggal Mulai (Opens At)</label>
                    <input
                      type="datetime-local"
                      required
                      value={newOpensAt}
                      onChange={(e) => setNewOpensAt(e.target.value)}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">Tanggal Selesai (Closes At)</label>
                    <input
                      type="datetime-local"
                      required
                      value={newClosesAt}
                      onChange={(e) => setNewClosesAt(e.target.value)}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">Cakupan (Scope Type)</label>
                    <select
                      value={newScope}
                      onChange={(e) => setNewScope(e.target.value)}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none"
                    >
                      <option value="BEM_UNIVERSITAS">BEM Universitas</option>
                      <option value="DEMA">Dewan Mahasiswa (DEMA)</option>
                      <option value="HMJ">Himpunan Mahasiswa Jurusan (HMJ)</option>
                      <option value="UKM">Unit Kegiatan Mahasiswa (UKM)</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setShowElectionForm(false)}
                    className="h-10 px-4 inline-flex items-center justify-center rounded-md border border-input bg-background text-sm font-semibold hover:bg-muted"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="h-10 px-6 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 text-sm font-semibold text-primary-foreground shadow transition-all hover:scale-[1.02] disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Simpan Draf"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* List of Elections for Admin */}
          <div className="grid gap-6">
            {elections.map((election) => (
              <div key={election.id} className="glass-card gradient-border rounded-2xl p-6 space-y-4 transition-all duration-300 hover:-translate-y-0.5 hover:glow-primary">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-3">
                  <div>
                    <h4 className="font-heading font-extrabold text-lg text-foreground">{election.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      ID Pemilu: {election.id} | Cakupan: {election.scopeType}
                    </p>
                  </div>

                  {/* Status update actions */}
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs font-bold bg-muted px-2.5 py-1 rounded border border-border text-foreground uppercase self-center">
                      Status: {election.status}
                    </span>

                    <select
                      value={election.status}
                      disabled={loading}
                      onChange={(e) => handleUpdateStatus(election.id, e.target.value as any)}
                      className="h-8 rounded-md border border-input bg-background px-2 text-xs font-semibold focus-visible:outline-none"
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="SCHEDULED">SCHEDULED</option>
                      <option value="OPEN">OPEN</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </div>
                </div>

                {/* Candidate Management inside Election */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h5 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      <User className="h-4 w-4 text-primary" />
                      Daftar Calon / Kandidat ({election.candidates.length})
                    </h5>

                    <button
                      onClick={() => setShowCandidateFormId(showCandidateFormId === election.id ? null : election.id)}
                      className="inline-flex h-8 items-center justify-center rounded border border-input bg-background px-3 text-xs font-semibold hover:bg-muted gap-1"
                    >
                      <UserPlus className="h-3 w-3 text-primary" />
                      Tambah Calon
                    </button>
                  </div>

                  {showCandidateFormId === election.id && (
                    <form onSubmit={(e) => handleCreateCandidate(e, election.id)} className="p-4 rounded-lg border border-border bg-muted/20 space-y-3">
                      <div>
                        <label className="block text-xs font-bold mb-1">Nama Calon / Pasangan Calon</label>
                        <input
                          type="text"
                          required
                          placeholder="Nama Lengkap Calon"
                          value={candName}
                          onChange={(e) => setCandName(e.target.value)}
                          className="w-full h-8 rounded-md border border-input bg-background px-3 text-xs focus-visible:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">Visi & Misi Ringkas</label>
                        <textarea
                          placeholder="Tulis visi misi di sini..."
                          value={candVision}
                          onChange={(e) => setCandVision(e.target.value)}
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs focus-visible:outline-none"
                        />
                      </div>
                      <div className="flex gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => setShowCandidateFormId(null)}
                          className="h-8 px-3 inline-flex items-center justify-center rounded border border-input bg-background text-xs font-semibold"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={loading}
                          className="h-8 px-4 inline-flex items-center justify-center rounded bg-primary text-xs font-bold text-primary-foreground shadow"
                        >
                          {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Simpan Kandidat"}
                        </button>
                      </div>
                    </form>
                  )}

                  {election.candidates.length === 0 ? (
                    <p className="text-xs text-muted-foreground italic bg-muted/10 p-4 rounded-lg border border-dashed border-border text-center">
                      Belum ada kandidat yang didaftarkan.
                    </p>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-4">
                      {election.candidates.map((cand) => (
                        <div key={cand.id} className="glass-card gradient-border rounded-xl p-4 flex items-start gap-3 transition-all duration-300 hover:-translate-y-0.5 hover:glow-primary">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-sm shrink-0 border border-primary/20">
                            {cand.name[0]}
                          </div>
                          <div>
                            <h6 className="text-xs font-bold text-foreground">{cand.name}</h6>
                            <p className="text-[10px] text-muted-foreground mt-1 leading-normal line-clamp-2">
                              Visi: {cand.vision || "-"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
