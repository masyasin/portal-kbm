import type { MetadataRoute } from "next"
import { prisma } from "@/lib/prisma"

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000"
const PROTO = ROOT_DOMAIN.includes("localhost") ? "http" : "https"
const BASE_URL = `${PROTO}://${ROOT_DOMAIN}`

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Halaman portal statis
  const staticPaths = [
    "",
    "/organisasi",
    "/berita",
    "/blog",
    "/agenda",
    "/alumni",
    "/komunitas",
    "/aspirasi",
    "/galeri",
    "/program-kerja",
    "/download",
    "/pemilu",
    "/tentang",
    "/cek-sertifikat",
  ]
  const portal: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${BASE_URL}${p}`,
    changeFrequency: "weekly",
    priority: p === "" ? 1 : 0.7,
  }))

  // Beranda tiap subdomain organisasi aktif
  let orgs: { slug: string }[] = []
  try {
    orgs = await prisma.organization.findMany({
      where: { active: true },
      select: { slug: true },
    })
  } catch {
    orgs = []
  }
  const orgPages: MetadataRoute.Sitemap = orgs.map((o) => ({
    url: `${PROTO}://${o.slug}.${ROOT_DOMAIN}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }))

  return [...portal, ...orgPages]
}
