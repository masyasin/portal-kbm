import { z } from "zod"

export const alumniSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter."),
  nim: z.string().optional().nullable(),
  jurusan: z.string().optional().nullable(),
  angkatan: z.string().optional().nullable(),
  graduationYear: z.string().optional().nullable(),
  currentJob: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  bio: z.string().optional().nullable(),
  linkedin: z
    .string()
    .url("URL LinkedIn tidak valid.")
    .refine((u) => /^https?:\/\//i.test(u), "URL harus diawali http:// atau https://")
    .optional()
    .nullable(),
  email: z.string().email("Format email tidak valid.").optional().or(z.literal("")),
})
