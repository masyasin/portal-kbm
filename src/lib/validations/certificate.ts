import { z } from "zod"

export const certificateSchema = z.object({
  recipientName: z.string().min(2, "Nama penerima minimal 2 karakter."),
  recipientNim: z.string().optional().nullable(),
  title: z.string().min(3, "Nama kegiatan minimal 3 karakter."),
  role: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  eventDate: z.string().optional().nullable(),
})
