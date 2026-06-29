import type { MetadataRoute } from "next"

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000"
const BASE_URL = `${ROOT_DOMAIN.includes("localhost") ? "http" : "https"}://${ROOT_DOMAIN}`

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/dashboard/", "/api/", "/vote", "/sertifikat-saya"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  }
}
