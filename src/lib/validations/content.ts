import { z } from "zod"

export const documentSchema = z.object({
  title: z.string().min(3, "Judul dokumen minimal 3 karakter."),
  description: z.string().optional().nullable(),
  fileUrl: z.string().min(1, "Berkas wajib diunggah."),
  fileType: z.string().optional().nullable(),
  fileSize: z.string().optional().nullable(),
  category: z.string().min(1).default("Umum"),
})

export const galleryItemSchema = z.object({
  imageUrl: z.string().min(1, "Gambar wajib diunggah."),
  caption: z.string().optional().nullable(),
  album: z.string().optional().nullable(),
})

export const workProgramSchema = z.object({
  title: z.string().min(3, "Judul program kerja minimal 3 karakter."),
  description: z.string().optional().nullable(),
  status: z.enum(["PLANNED", "ONGOING", "DONE", "CANCELLED"]).default("PLANNED"),
  period: z.string().optional().nullable(),
  budget: z.string().optional().nullable(),
})
