import { prisma } from "@/lib/prisma"

/**
 * Kirim pesan ke channel/grup Telegram organisasi (best-effort).
 * Membaca konfigurasi Integration milik org. Tidak melempar error agar tidak
 * menggagalkan aksi utama (mis. publikasi berita).
 */
export async function broadcastTelegram(organizationId: string, text: string): Promise<boolean> {
  try {
    const integ = await prisma.integration.findUnique({ where: { organizationId } })
    if (!integ || !integ.telegramEnabled || !integ.telegramBotToken || !integ.telegramChatId) {
      return false
    }
    const res = await fetch(`https://api.telegram.org/bot${integ.telegramBotToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: integ.telegramChatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: false,
      }),
    })
    return res.ok
  } catch (error) {
    console.error("broadcastTelegram error:", error)
    return false
  }
}
