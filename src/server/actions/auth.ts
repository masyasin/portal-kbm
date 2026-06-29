"use server"

import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { registerSchema } from "@/lib/validations/auth"

export async function registerUser(prevState: any, formData: FormData) {
  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const nim = formData.get("nim") as string
  const password = formData.get("password") as string

  const validation = registerSchema.safeParse({ name, email, nim, password })
  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0].message,
    }
  }

  try {
    // 1. Cek apakah NIM terdaftar di Buku Induk Mahasiswa (Student)
    const student = await prisma.student.findUnique({
      where: { nim }
    })

    if (!student) {
      return {
        success: false,
        message: "NIM Anda tidak terdaftar di Buku Induk Mahasiswa. Silakan hubungi admin.",
      }
    }

    if (!student.active) {
      return {
        success: false,
        message: "Status mahasiswa Anda tidak aktif.",
      }
    }

    // 2. Cek apakah NIM atau Email sudah memiliki akun User
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { nim }
        ]
      }
    })

    if (existingUser) {
      return {
        success: false,
        message: "Email atau NIM sudah terdaftar sebagai pengguna.",
      }
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // 4. Buat user baru (sambungkan dengan jurusan/angkatan dari data Student)
    await prisma.user.create({
      data: {
        name: student.name, // Gunakan nama resmi dari Buku Induk
        email,
        nim,
        password: hashedPassword,
        jurusan: student.jurusan,
        angkatan: student.angkatan,
        status: "ACTIVE"
      }
    })

    return {
      success: true,
      message: "Registrasi berhasil! Silakan masuk dengan akun Anda.",
    }
  } catch (error) {
    console.error("Registration error:", error)
    return {
      success: false,
      message: "Terjadi kesalahan sistem. Silakan coba beberapa saat lagi.",
    }
  }
}
