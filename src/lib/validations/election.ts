import { z } from "zod"

export const electionSchema = z.object({
  title: z.string().min(5, "Judul pemilu minimal 5 karakter."),
  scopeType: z.enum(["BEM_UNIVERSITAS", "DEMA_UNIVERSITAS", "FAKULTAS", "JURUSAN", "BEM_FAKULTAS", "DEMA_FAKULTAS", "HMJ", "UKM", "KPU_MAHASISWA", "PANWASLU_MAHASISWA", "ALUMNI", "KOMUNITAS"]),
  opensAt: z.string().min(1, "Tanggal mulai wajib diisi."),
  closesAt: z.string().min(1, "Tanggal selesai wajib diisi."),
  organizerId: z.string().min(1, "Penyelenggara wajib diisi.")
})

export const candidateSchema = z.object({
  electionId: z.string().min(1, "ID Pemilu wajib diisi."),
  name: z.string().min(3, "Nama kandidat minimal 3 karakter."),
  vision: z.string().optional().nullable(),
  photo: z.string().optional().nullable()
})
