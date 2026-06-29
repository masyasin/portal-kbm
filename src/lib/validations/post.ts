import { z } from "zod"

export const postSchema = z.object({
  title: z.string().min(5, "Judul minimal 5 karakter."),
  content: z.string().min(10, "Isi konten minimal 10 karakter."),
  type: z.enum(["NEWS", "BLOG"]),
  organizationId: z.string().min(1, "Organisasi wajib dipilih."),
  coverImage: z.string().optional().nullable()
})
