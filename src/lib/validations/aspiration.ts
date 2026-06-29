import { z } from "zod"

export const aspirationSchema = z.object({
  subject: z.string().min(5, "Subjek minimal 5 karakter."),
  content: z.string().min(10, "Isi pengaduan/aspirasi minimal 10 karakter."),
  organizationId: z.string().min(1, "Tujuan organisasi wajib dipilih."),
  isAnonymous: z.boolean().default(false)
})
