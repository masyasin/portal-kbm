import { cache } from "react"
import { prisma } from "@/lib/prisma"

/**
 * Cegah XSS via skema berbahaya (javascript:, data:, vbscript:) pada href/src
 * yang berasal dari data org (dikontrol admin org). Izinkan path relatif internal & http(s).
 */
export function safeUrl(u: unknown): string | undefined {
  if (typeof u !== "string") return undefined
  const t = u.trim()
  if (!t) return undefined
  if (t.startsWith("/") && !t.startsWith("//")) return t // path relatif internal (mis. /uploads/...)
  try {
    const parsed = new URL(t)
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : undefined
  } catch {
    return undefined
  }
}

/**
 * URL portal utama (root domain) untuk tautan lintas-subdomain, mis. /login.
 */
export function portalUrl(path = ""): string {
  const base = process.env.NEXTAUTH_URL || "http://localhost:3000"
  return `${base}${path}`
}

/**
 * Menyelesaikan resolusi dari subdomain (slug) menjadi objek Organisasi.
 * Digunakan untuk memvalidasi dan memuat profil tenant.
 * Dibungkus cache() agar tidak query berulang dalam satu request (layout + page).
 */
export const getTenantBySubdomain = cache(async (slug: string) => {
  if (!slug) return null

  return await prisma.organization.findUnique({
    where: {
      slug,
      active: true,
    },
  })
})

/**
 * Mengambil data Organisasi secara lengkap beserta relasi postingan (terbit) dan agenda kegiatan.
 */
export const getTenantWithDetails = cache(async (slug: string) => {
  if (!slug) return null

  return await prisma.organization.findUnique({
    where: {
      slug,
      active: true,
    },
    include: {
      memberships: {
        include: {
          user: true,
        },
      },
      posts: {
        where: {
          status: "PUBLISHED",
        },
        include: {
          author: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      events: {
        orderBy: {
          date: "asc",
        },
      },
    },
  })
})
