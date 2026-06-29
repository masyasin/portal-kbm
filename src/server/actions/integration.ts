"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { OrgRole } from "@prisma/client"
import { requireRole } from "@/lib/rbac"
import { getActiveOrgId } from "@/lib/workspace"
import { broadcastTelegram } from "@/lib/telegram"
import { sendMail, isMailConfigured } from "@/lib/mailer"
import { revalidatePath } from "next/cache"

const ADMIN_ROLES = [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN]

async function requireActiveOrgAdmin() {
  const session = await auth()
  if (!session?.user) throw new Error("Anda harus masuk terlebih dahulu.")
  const userId = (session.user as any).id
  const orgId = await getActiveOrgId(userId)
  if (!orgId) throw new Error("Tidak ada workspace organisasi aktif.")
  await requireRole(userId, ADMIN_ROLES, orgId)
  return { userId, orgId }
}

export async function saveIntegration(formData: FormData) {
  try {
    const { orgId } = await requireActiveOrgAdmin()

    const telegramEnabled = formData.get("telegramEnabled") === "on"
    const telegramBotToken = ((formData.get("telegramBotToken") as string) || "").trim() || null
    const telegramChatId = ((formData.get("telegramChatId") as string) || "").trim() || null
    const emailEnabled = formData.get("emailEnabled") === "on"
    const notifyEmail = ((formData.get("notifyEmail") as string) || "").trim() || null

    if (telegramEnabled && (!telegramBotToken || !telegramChatId)) {
      return { success: false, message: "Aktifkan Telegram membutuhkan Bot Token dan Chat ID." }
    }

    await prisma.integration.upsert({
      where: { organizationId: orgId },
      create: { organizationId: orgId, telegramEnabled, telegramBotToken, telegramChatId, emailEnabled, notifyEmail },
      update: { telegramEnabled, telegramBotToken, telegramChatId, emailEnabled, notifyEmail },
    })

    revalidatePath("/dashboard/integrasi")
    return { success: true, message: "Pengaturan integrasi disimpan." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal menyimpan integrasi." }
  }
}

/** Kirim pesan uji ke Telegram untuk memastikan konfigurasi benar. */
export async function testTelegram() {
  try {
    const { orgId } = await requireActiveOrgAdmin()
    const ok = await broadcastTelegram(orgId, "✅ Tes koneksi Telegram dari Portal KBM Universitas Raharja berhasil.")
    return ok
      ? { success: true, message: "Pesan uji terkirim. Cek channel/grup Telegram Anda." }
      : { success: false, message: "Gagal mengirim. Periksa Bot Token, Chat ID, dan status aktif." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal mengirim pesan uji." }
  }
}

/** Kirim email uji untuk memastikan konfigurasi SMTP & alamat tujuan benar. */
export async function testEmail() {
  try {
    const { orgId } = await requireActiveOrgAdmin()
    const integ = await prisma.integration.findUnique({ where: { organizationId: orgId } })
    if (!integ?.emailEnabled || !integ.notifyEmail) {
      return { success: false, message: "Aktifkan Email dan isi alamat tujuan terlebih dahulu." }
    }
    if (!isMailConfigured()) {
      return { success: false, message: "SMTP server belum dikonfigurasi di environment (.env): SMTP_HOST/SMTP_PORT." }
    }
    const ok = await sendMail(
      integ.notifyEmail,
      "Tes Email — Portal KBM Universitas Raharja",
      "<p>✅ Konfigurasi email Anda berhasil. Ini adalah pesan uji dari Portal KBM Universitas Raharja.</p>"
    )
    return ok
      ? { success: true, message: "Email uji terkirim. Periksa kotak masuk tujuan." }
      : { success: false, message: "Gagal mengirim email uji. Periksa konfigurasi SMTP." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal mengirim email uji." }
  }
}
