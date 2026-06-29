import { redirect } from "next/navigation"

/**
 * Rute /register sesuai peta halaman KONSEP.
 * Form registrasi sudah ada di halaman login (mode toggle), jadi kita arahkan
 * ke /login?register=true agar tidak menduplikasi UI (prinsip reuse).
 */
export default function RegisterPage() {
  redirect("/login?register=true")
}
