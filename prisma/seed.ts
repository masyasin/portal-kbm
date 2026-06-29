import "dotenv/config"
// @ts-ignore — pnpm stores generated Prisma client in a hashed path; runtime works fine
import { PrismaClient } from "@prisma/client"
import { PrismaMariaDb } from "@prisma/adapter-mariadb"
import bcrypt from "bcryptjs"

// Parse DATABASE_URL
console.log("SEED PROCESS DATABASE_URL:", process.env.DATABASE_URL)
const dbUrlString = process.env.DATABASE_URL || "mysql://root@localhost:3307/kbm_raharja"
console.log("SEED PARSING URL STRING:", dbUrlString)
const dbUrl = new URL(dbUrlString)
console.log("SEED PARSED PORT:", dbUrl.port)

const adapter = new PrismaMariaDb({
  host: dbUrl.hostname || "localhost",
  port: dbUrl.port ? parseInt(dbUrl.port) : 3307,
  user: dbUrl.username || "root",
  password: dbUrl.password || "",
  database: dbUrl.pathname.replace(/^\//, "") || "kbm_raharja",
  connectionLimit: 5,
})

const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("Memulai seeding database...")

  // 1. Bersihkan data lama jika ada
  await prisma.membership.deleteMany({})
  await prisma.organization.deleteMany({})
  await prisma.user.deleteMany({})
  await prisma.student.deleteMany({})

  // 2. Seed Buku Induk Mahasiswa (Student)
  console.log("Seeding Buku Induk Mahasiswa...")
  const student1 = await prisma.student.create({
    data: {
      nim: "2211470001",
      name: "Ahmad Syarif",
      jurusan: "Teknik Informatika",
      fakultas: "Sains dan Teknologi",
      angkatan: "2022",
      active: true,
    }
  })

  const student2 = await prisma.student.create({
    data: {
      nim: "2211470002",
      name: "Siti Aminah",
      jurusan: "Sistem Informasi",
      fakultas: "Sains dan Teknologi",
      angkatan: "2022",
      active: true,
    }
  })

  const student3 = await prisma.student.create({
    data: {
      nim: "2211470003",
      name: "Farhan Hakim",
      jurusan: "Manajemen Informatika",
      fakultas: "Sains dan Teknologi",
      angkatan: "2023",
      active: true,
    }
  })

  // 3. Seed Pengguna (User)
  console.log("Seeding pengguna awal...")
  const hashedPassword = await bcrypt.hash("password123", 12)
  
  // Super Admin / KPU Ketua
  const adminUser = await prisma.user.create({
    data: {
      name: "Admin KBM & KPU Ketua",
      email: "admin@raharja.ac.id",
      nim: "2200000000",
      password: hashedPassword,
      jurusan: "Teknik Informatika",
      angkatan: "2022",
      status: "ACTIVE",
    }
  })

  // Pengguna mahasiswa biasa (sudah terdaftar akun)
  const regularUser = await prisma.user.create({
    data: {
      name: "Ahmad Syarif",
      email: "ahmad@raharja.ac.id",
      nim: "2211470001",
      password: hashedPassword,
      jurusan: "Teknik Informatika",
      angkatan: "2022",
      status: "ACTIVE",
    }
  })

  // 4. Seed Organisasi (Organization)
  console.log("Seeding organisasi...")
  const bem = await prisma.organization.create({
    data: {
      type: "BEM_UNIVERSITAS",
      name: "Badan Eksekutif Mahasiswa (BEM)",
      slug: "bem",
      logo: "https://images.unsplash.com/photo-1594732832278-abd644401426?w=100&auto=format&fit=crop&q=60",
      description: "BEM Universitas Raharja adalah lembaga eksekutif tertinggi di tingkat universitas yang menaungi aspirasi dan kegiatan mahasiswa.",
      vision: "Menjadikan KBM Universitas Raharja yang aktif, progresif, dan sinergis dalam mewujudkan mahasiswa yang inovatif dan berintegritas.",
      mission: "1. Menampung dan memperjuangkan aspirasi mahasiswa Universitas Raharja.\n2. Menyelenggarakan kegiatan kemahasiswaan yang berorientasi pada pengembangan soft skill dan hard skill.\n3. Membangun sinergi yang harmonis dengan seluruh elemen civitas akademika.",
      themeColor: "#059669", // Emerald Green
      contact: {
        email: "bem@raharja.ac.id",
        phone: "+62 812-3456-7890",
        address: "Gedung Pusat Kegiatan Mahasiswa Lt. 2, Universitas Raharja"
      },
      social: {
        instagram: "https://instagram.com/bem_raharja",
        twitter: "https://twitter.com/bem_raharja",
        youtube: "https://youtube.com/bem_raharja_channel"
      }
    }
  })

  const kpu = await prisma.organization.create({
    data: {
      type: "KPU_MAHASISWA",
      name: "Komisi Pemilihan Umum Mahasiswa (KPU-M)",
      slug: "kpu",
      description: "KPU Mahasiswa adalah lembaga independen penyelenggara Pemilihan Raya Mahasiswa (Pemira) Universitas Raharja.",
      vision: "Menyelenggarakan Pemira KBM Universitas Raharja yang demokratis, bersih, jujur, adil, dan berintegritas tinggi.",
      mission: "1. Menyelenggarakan seluruh tahapan Pemira tepat waktu.\n2. Menjamin hak pilih setiap mahasiswa tersalurkan dengan aman dan rahasia.\n3. Melaksanakan pemungutan dan rekapitulasi suara secara transparan.",
      themeColor: "#dc2626", // Red
      contact: {
        email: "kpu@raharja.ac.id",
        phone: "+62 899-8765-4321",
        address: "Gedung Pusat Kegiatan Mahasiswa Lt. 1, Universitas Raharja"
      }
    }
  })

  const dema = await prisma.organization.create({
    data: {
      type: "DEMA_UNIVERSITAS",
      name: "Dewan Mahasiswa (DEMA)",
      slug: "dema",
      description: "DEMA Universitas Raharja adalah lembaga legislatif tertinggi tingkat universitas yang bertugas melakukan pengawasan, legislasi, dan pengesahan anggaran KBM.",
      vision: "Mewujudkan lembaga legislatif mahasiswa yang aspiratif, kritis, transparan, dan akuntabel demi kemajuan KBM Raharja.",
      mission: "1. Mengawasi pelaksanaan program kerja BEM Universitas.\n2. Membahas dan mengesahkan Rencana Anggaran Belanja (RAB) organisasi eksekutif.\n3. Menjadi wadah penyaluran dan penyelesaian aspirasi mahasiswa secara terstruktur.",
      themeColor: "#4f46e5", // Indigo
      contact: {
        email: "dema@raharja.ac.id",
        address: "Gedung Pusat Kegiatan Mahasiswa Lt. 2, Universitas Raharja"
      }
    }
  })

  const bemFst = await prisma.organization.create({
    data: {
      type: "BEM_FAKULTAS",
      name: "Badan Eksekutif Mahasiswa Fakultas Sains & Teknologi (BEM FST)",
      slug: "bem-fst",
      description: "BEM FST adalah lembaga eksekutif tingkat fakultas Sains dan Teknologi yang bertugas menaungi seluruh mahasiswa prodi informatika dan sistem informasi.",
      vision: "Menjadikan mahasiswa FST tradisi unggul dalam riset inovasi dan kolaborasi teknologi.",
      themeColor: "#0d9488", // Teal
      contact: {
        email: "bemfst@raharja.ac.id"
      }
    }
  })

  const demaFst = await prisma.organization.create({
    data: {
      type: "DEMA_FAKULTAS",
      name: "Dewan Mahasiswa Fakultas Sains & Teknologi (DEMA FST)",
      slug: "dema-fst",
      description: "Lembaga legislatif tingkat fakultas Sains dan Teknologi di Universitas Raharja.",
      themeColor: "#6366f1", // Indigo Accent
      contact: {
        email: "demafst@raharja.ac.id"
      }
    }
  })

  const hmjTi = await prisma.organization.create({
    data: {
      type: "HMJ",
      name: "Himpunan Mahasiswa Jurusan Teknik Informatika (HMJ-TI)",
      slug: "hmj-ti",
      description: "HMJ-TI adalah organisasi tingkat jurusan yang berfokus pada pengembangan keilmuan dan kreativitas mahasiswa Teknik Informatika.",
      vision: "Menciptakan komunitas mahasiswa Informatika yang solid, kreatif, dan unggul di bidang teknologi informasi.",
      mission: "1. Mengadakan pelatihan coding dan workshop teknologi terkini secara berkala.\n2. Mewadahi proyek kolaboratif antar mahasiswa.\n3. Menyelenggarakan kegiatan pengabdian masyarakat berbasis teknologi.",
      themeColor: "#2563eb", // Blue
      contact: {
        email: "hmjti@raharja.ac.id",
        phone: "+62 856-7890-1234",
        address: "Lab Komputer Gedung B, Universitas Raharja"
      },
      social: {
        instagram: "https://instagram.com/hmjti_raharja",
        telegram: "https://t.me/hmjti_raharja"
      }
    }
  })

  const hmjSi = await prisma.organization.create({
    data: {
      type: "HMJ",
      name: "Himpunan Mahasiswa Jurusan Sistem Informasi (HMJ-SI)",
      slug: "hmj-si",
      description: "HMJ-SI berfokus pada pengembangan bisnis IT, analisis sistem, dan e-commerce mahasiswa Sistem Informasi.",
      themeColor: "#db2777", // Pink
      contact: {
        email: "hmjsi@raharja.ac.id"
      }
    }
  })

  const ukmMusic = await prisma.organization.create({
    data: {
      type: "UKM",
      name: "Unit Kegiatan Mahasiswa Musik (UKM Musik)",
      slug: "ukm-musik",
      description: "Wadah bagi mahasiswa Universitas Raharja yang memiliki minat dan bakat di bidang musik dan seni pertunjukan.",
      themeColor: "#ea580c", // Orange
      contact: {
        email: "music@raharja.ac.id"
      }
    }
  })

  const ukmSports = await prisma.organization.create({
    data: {
      type: "UKM",
      name: "Unit Kegiatan Mahasiswa Olahraga (UKM Olahraga)",
      slug: "ukm-olahraga",
      description: "Wadah kegiatan kemahasiswaan di bidang olahraga seperti futsal, basket, bulutangkis, dan catur.",
      themeColor: "#16a34a", // Green
      contact: {
        email: "sports@raharja.ac.id"
      }
    }
  })

  const panwaslu = await prisma.organization.create({
    data: {
      type: "PANWASLU_MAHASISWA",
      name: "Panitia Pengawas Pemilu Mahasiswa (Panwaslu-M)",
      slug: "panwaslu",
      description: "Lembaga independen yang bertugas mengawasi jalannya tahapan Pemilihan Raya (Pemira) KBM Universitas Raharja agar jujur dan adil.",
      themeColor: "#d97706", // Amber
      contact: {
        email: "panwaslu@raharja.ac.id"
      }
    }
  })

  const alumni = await prisma.organization.create({
    data: {
      type: "ALUMNI",
      name: "Ikatan Alumni Universitas Raharja (IKARAHARJA)",
      slug: "alumni",
      description: "Wadah pemersatu jejaring dan komunikasi alumni lulusan Universitas Raharja.",
      themeColor: "#4b5563", // Gray
      contact: {
        email: "alumni@raharja.ac.id"
      }
    }
  })

  // 5. Seed Keanggotaan (Membership) & Peran
  console.log("Seeding keanggotaan...")
  
  // Admin menjadi SUPER_ADMIN/KPU/PANWASLU di semua org untuk memudahkan pengujian full-access
  const allOrgs = [bem, dema, bemFst, demaFst, kpu, hmjTi, hmjSi, ukmMusic, ukmSports, panwaslu, alumni]
  for (const org of allOrgs) {
    let role: string = "SUPER_ADMIN"
    if (org.slug === "kpu") role = "KPU"
    if (org.slug === "panwaslu") role = "PANWASLU"
    
    await prisma.membership.create({
      data: {
        userId: adminUser.id,
        orgId: org.id,
        role: role as any,
        position: `Administrator Utama ${org.name}`,
      }
    })
  }

  // Ahmad Syarif (Regular User) menjadi member biasa di BEM, HMJ-TI, HMJ-SI, UKM Musik, UKM Olahraga
  const memberOrgs = [bem, hmjTi, hmjSi, ukmMusic, ukmSports]
  for (const org of memberOrgs) {
    await prisma.membership.create({
      data: {
        userId: regularUser.id,
        orgId: org.id,
        role: "MEMBER" as any,
        position: "Anggota Aktif",
      }
    })
  }

  // 6. Seed Data Pemilu (E-Voting)
  console.log("Seeding data pemilu...")
  const duaHariLalu = new Date()
  duaHariLalu.setDate(duaHariLalu.getDate() - 2)
  const duaHariLagi = new Date()
  duaHariLagi.setDate(duaHariLagi.getDate() + 2)

  // Pemilu BEM Aktif
  const pemiraBem = await prisma.election.create({
    data: {
      title: "Pemilihan Raya Ketua & Wakil Ketua BEM 2026",
      scopeType: "BEM_UNIVERSITAS",
      organizerId: kpu.id,
      opensAt: duaHariLalu,
      closesAt: duaHariLagi,
      status: "OPEN",
    }
  })

  const candBem1 = await prisma.candidate.create({
    data: {
      electionId: pemiraBem.id,
      name: "Farhan Hakim & Siti Aminah",
      vision: "Mewujudkan BEM Universitas Raharja yang progresif, inklusif, dan adaptif terhadap perkembangan teknologi global.",
    }
  })

  const candBem2 = await prisma.candidate.create({
    data: {
      electionId: pemiraBem.id,
      name: "Ahmad Syarif & Riana Putri",
      vision: "Sinergi KBM Raharja yang aktif dalam inovasi riset, kepedulian sosial, dan kemitraan industri nasional.",
    }
  })

  // Pemilu HMJ TI Selesai
  const setahunLaluMulai = new Date()
  setahunLaluMulai.setFullYear(setahunLaluMulai.getFullYear() - 1)
  const setahunLaluSelesai = new Date()
  setahunLaluSelesai.setFullYear(setahunLaluSelesai.getFullYear() - 1)
  setahunLaluSelesai.setHours(setahunLaluSelesai.getHours() + 8)

  const pemiluTiSelesai = await prisma.election.create({
    data: {
      title: "Pemilihan Ketua Himpunan Mahasiswa Jurusan TI 2025",
      scopeType: "HMJ",
      organizerId: kpu.id,
      opensAt: setahunLaluMulai,
      closesAt: setahunLaluSelesai,
      status: "CLOSED",
    }
  })

  const candTi1 = await prisma.candidate.create({
    data: {
      electionId: pemiluTiSelesai.id,
      name: "Randi Pangalila",
      vision: "Menjadikan HMJ-TI pusat kreativitas IT mahasiswa melalui bootcamp dan hackathon tahunan.",
    }
  })

  const candTi2 = await prisma.candidate.create({
    data: {
      electionId: pemiluTiSelesai.id,
      name: "Budi Santoso",
      vision: "Fokus pada pengabdian masyarakat berbasis tech dan kolaborasi riset dosen-mahasiswa.",
    }
  })

  // Seed Ballots (Suara dummy untuk rekapitulasi)
  console.log("Seeding ballots (suara dummy)...")
  // 15 suara untuk Randi Pangalila
  for (let i = 0; i < 15; i++) {
    await prisma.ballot.create({
      data: {
        electionId: pemiluTiSelesai.id,
        candidateId: candTi1.id,
        castAt: setahunLaluMulai,
      }
    })
  }
  // 10 suara untuk Budi Santoso
  for (let i = 0; i < 10; i++) {
    await prisma.ballot.create({
      data: {
        electionId: pemiluTiSelesai.id,
        candidateId: candTi2.id,
        castAt: setahunLaluMulai,
      }
    })
  }

  console.log("Seeding database selesai sukses!")
}

main()
  .catch((e) => {
    console.error("Kesalahan saat seeding:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
