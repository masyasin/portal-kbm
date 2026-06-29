"use client"

import { useState, useActionState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"
import Link from "next/link"
import { registerUser } from "@/server/actions/auth"
import { ShieldAlert, CheckCircle2, Loader2, ArrowLeft } from "lucide-react"

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isRegisterParam = searchParams.get("register") === "true"

  const [isRegister, setIsRegister] = useState(isRegisterParam)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Login form states
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")

  // Register state from Server Action
  const [registerState, registerAction, isRegisterPending] = useActionState(
    async (prevState: any, formData: FormData) => {
      setError(null)
      setSuccess(null)
      const res = await registerUser(prevState, formData)
      if (res.success) {
        setSuccess(res.message)
        setIsRegister(false)
      } else {
        setError(res.message)
      }
      return res
    },
    null
  )

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)

    try {
      const res = await signIn("credentials", {
        email: loginEmail,
        password: loginPassword,
        redirect: false,
      })

      if (res?.error) {
        setError("NIM/Email atau password salah.")
      } else {
        router.push("/dashboard")
        router.refresh()
      }
    } catch (err) {
      console.error(err)
      setError("Terjadi kesalahan teknis saat login.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <Link 
        href="/"
        className="absolute top-4 left-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Beranda
      </Link>

      <div className="aurora-bg relative w-full max-w-md overflow-hidden glass-card gradient-border rounded-2xl shadow-xl transition-all">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-primary/10 to-emerald-600/10 border-b border-border/40 text-center">
          <div className="mx-auto h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-emerald-600 ring-1 ring-secondary/30 flex items-center justify-center text-primary-foreground font-bold text-lg shadow-md mb-3">
            R
          </div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            KBM Universitas <span className="text-aurora">Raharja</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {isRegister ? "Pendaftaran Akun Baru" : "Masuk ke Portal KBM"}
          </p>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {/* Notifications */}
          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg bg-destructive/10 p-3 text-sm text-destructive border border-destructive/20">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-3 text-sm text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {!isRegister ? (
            /* Login Form */
            <form key="form-login" onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="email">
                  NIM atau Email
                </label>
                <input
                  id="email"
                  type="text"
                  required
                  placeholder="Masukkan NIM atau email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-sm font-medium text-foreground" htmlFor="password">
                    Password
                  </label>
                  <a href="#" className="text-xs text-primary hover:underline">Lupa Password?</a>
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-10 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 glow-primary text-sm font-semibold text-primary-foreground shadow hover:opacity-95 transition-all focus:outline-none disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menghubungkan...
                  </>
                ) : (
                  "Masuk"
                )}
              </button>
            </form>
          ) : (
            /* Register Form (Server Action) */
            <form key="form-register" action={registerAction} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="reg-nim">
                  NIM (Nomor Induk Mahasiswa)
                </label>
                <input
                  id="reg-nim"
                  name="nim"
                  type="text"
                  required
                  placeholder="Masukkan NIM resmi Anda"
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="reg-name">
                  Nama Lengkap (Sesuai Buku Induk)
                </label>
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Masukkan nama lengkap Anda"
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="reg-email">
                  Email
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  required
                  placeholder="mahasiswa@raharja.ac.id"
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="reg-password">
                  Password (Minimal 6 Karakter)
                </label>
                <input
                  id="reg-password"
                  name="password"
                  type="password"
                  required
                  placeholder="Buat password baru"
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <button
                type="submit"
                disabled={isRegisterPending}
                className="w-full h-10 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-primary to-emerald-600 ring-1 ring-secondary/30 glow-primary text-sm font-semibold text-primary-foreground shadow hover:opacity-95 transition-all focus:outline-none disabled:opacity-50"
              >
                {isRegisterPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Mendaftarkan...
                  </>
                ) : (
                  "Daftar"
                )}
              </button>
            </form>
          )}

          {/* Form Toggle Footer */}
          <div className="mt-6 text-center text-sm">
            {!isRegister ? (
              <span className="text-muted-foreground">
                Belum punya akun?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(true)
                    setError(null)
                    setSuccess(null)
                  }}
                  className="text-primary font-semibold hover:underline"
                >
                  Daftar di sini
                </button>
              </span>
            ) : (
              <span className="text-muted-foreground">
                Sudah punya akun?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(false)
                    setError(null)
                    setSuccess(null)
                  }}
                  className="text-primary font-semibold hover:underline"
                >
                  Masuk di sini
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}
