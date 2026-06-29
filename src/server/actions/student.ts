"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { z } from "zod"

const studentRowSchema = z.object({
  nim: z.string().min(3),
  name: z.string().min(2),
  jurusan: z.string().min(2),
  fakultas: z.string().min(2),
  angkatan: z.string().min(4),
})

export async function importStudents(studentsData: any[]) {
  // Otorisasi: Pastikan user login (untuk saat ini, siapapun yang terdaftar bisa,
  // di fase lanjutan kita perketat hanya Super Admin/KPU via RBAC)
  const session = await auth()
  if (!session) {
    return {
      success: false,
      message: "Anda harus masuk terlebih dahulu.",
    }
  }

  // Validasi data
  const validatedStudents: any[] = []
  const errors: string[] = []

  studentsData.forEach((row, index) => {
    // Bersihkan spasi dan pastikan data tidak kosong
    const cleanedRow = {
      nim: String(row.NIM || row.nim || "").trim(),
      name: String(row.Nama || row.name || row.nama || "").trim(),
      jurusan: String(row.Jurusan || row.jurusan || "").trim(),
      fakultas: String(row.Fakultas || row.fakultas || "").trim(),
      angkatan: String(row.Angkatan || row.angkatan || "").trim(),
    }

    const validation = studentRowSchema.safeParse(cleanedRow)
    if (validation.success) {
      validatedStudents.push(validation.data)
    } else {
      errors.push(`Baris ${index + 1}: ${validation.error.issues[0].message}`)
    }
  })

  if (validatedStudents.length === 0) {
    return {
      success: false,
      message: "Tidak ada data mahasiswa yang valid untuk di-import.",
      errors,
    }
  }

  try {
    // Gunakan transaksi untuk melakukan upsert secara manual
    // MySQL mendukung createMany dengan skipDuplicates: true
    const result = await prisma.student.createMany({
      data: validatedStudents.map(student => ({
        nim: student.nim,
        name: student.name,
        jurusan: student.jurusan,
        fakultas: student.fakultas,
        angkatan: student.angkatan,
        active: true,
      })),
      skipDuplicates: true,
    })

    // Update siswa yang sudah ada jika perlu, atau cukup info
    return {
      success: true,
      message: `Berhasil mengimpor ${result.count} data mahasiswa baru ke Buku Induk.`,
      importedCount: result.count,
      duplicateOrSkippedCount: validatedStudents.length - result.count,
      errors: errors.length > 0 ? errors.slice(0, 10) : undefined, // batasi return error ke client
    }
  } catch (error) {
    console.error("Bulk import error:", error)
    return {
      success: false,
      message: "Terjadi kesalahan database saat mengimpor data.",
    }
  }
}
