import nodemailer, { type Transporter } from "nodemailer"
import { prisma } from "@/lib/prisma"

/**
 * Pengiriman email via SMTP (Nodemailer). Konfigurasi lewat env:
 *   SMTP_HOST, SMTP_PORT, SMTP_SECURE ("true"/"false"), SMTP_USER, SMTP_PASS, SMTP_FROM
 * Bersifat best-effort: jika SMTP belum dikonfigurasi, fungsi mengembalikan false
 * tanpa melempar error (agar tidak menggagalkan aksi utama).
 */

let transporter: Transporter | null = null

export function isMailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT)
}

function getTransporter(): Transporter | null {
  if (!isMailConfigured()) return null
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true", // true untuk port 465
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    })
  }
  return transporter
}

/** Escape teks agar aman dimasukkan ke dalam HTML email. */
export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export async function sendMail(to: string, subject: string, html: string): Promise<boolean> {
  try {
    const t = getTransporter()
    if (!t || !to) return false
    const from = process.env.SMTP_FROM || process.env.SMTP_USER || "no-reply@kbm-raharja.local"
    await t.sendMail({ from, to, subject, html })
    return true
  } catch (error) {
    console.error("sendMail error:", error)
    return false
  }
}

/** Kirim email broadcast ke alamat tujuan yang dikonfigurasi pada Integration org. */
export async function sendOrgBroadcastEmail(
  organizationId: string,
  subject: string,
  html: string
): Promise<boolean> {
  try {
    const integ = await prisma.integration.findUnique({ where: { organizationId } })
    if (!integ || !integ.emailEnabled || !integ.notifyEmail) return false
    return await sendMail(integ.notifyEmail, subject, html)
  } catch (error) {
    console.error("sendOrgBroadcastEmail error:", error)
    return false
  }
}
