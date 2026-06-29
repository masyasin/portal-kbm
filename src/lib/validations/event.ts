import { z } from "zod"

export const eventSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter."),
  description: z.string().optional().nullable(),
  date: z.string().min(1, "Tanggal kegiatan wajib diisi."),
  location: z.string().min(3, "Lokasi minimal 3 karakter."),
  organizationId: z.string().min(1, "Organisasi wajib dipilih.")
})
