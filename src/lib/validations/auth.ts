import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().email("Format email tidak valid."),
  password: z.string().min(6, "Password minimal 6 karakter.")
})

export const registerSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter."),
  email: z.string().email("Format email tidak valid."),
  nim: z.string().min(5, "NIM minimal 5 karakter."),
  password: z.string().min(6, "Password minimal 6 karakter.")
})
