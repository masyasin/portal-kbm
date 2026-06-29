import { PrismaClient } from "@prisma/client"
import { PrismaMariaDb } from "@prisma/adapter-mariadb"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

let prisma: PrismaClient

if (globalForPrisma.prisma) {
  prisma = globalForPrisma.prisma
} else {
  // Parse DATABASE_URL
  const dbUrlString = process.env.DATABASE_URL || "mysql://root@localhost:3307/kbm_raharja"
  const dbUrl = new URL(dbUrlString)

  const adapter = new PrismaMariaDb({
    host: dbUrl.hostname || "localhost",
    port: dbUrl.port ? parseInt(dbUrl.port) : 3307,
    user: dbUrl.username || "root",
    password: dbUrl.password || "",
    database: dbUrl.pathname.replace(/^\//, "") || "kbm_raharja",
    connectionLimit: 10,
  })

  prisma = new PrismaClient({ adapter })

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma
  }
}

export { prisma }
