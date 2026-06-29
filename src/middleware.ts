import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const url = request.nextUrl
  const pathname = url.pathname

  // Kecualikan file statis, API routes, dan file internal Next.js
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/static") ||
    pathname.includes(".") || // favicon.ico, logo.png, dll
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next()
  }

  // Ambil host dari header
  const host = request.headers.get("host") || ""
  
  // Ambil ROOT_DOMAIN dari env (default ke localhost:3000)
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000"

  // Deteksi subdomain
  // Buang rootDomain dari host untuk mendapatkan subdomain
  // Misal: host = "bem.localhost:3000", rootDomain = "localhost:3000" -> subdomain = "bem"
  let subdomain = ""
  if (host.endsWith(rootDomain)) {
    subdomain = host.replace(`.${rootDomain}`, "").replace(rootDomain, "").trim()
  }

  // Jika ada subdomain dan bukan 'www' atau 'admin'
  if (subdomain && subdomain !== "www" && subdomain !== "admin") {
    // Lakukan rewrite internal ke folder organisasi (org)/[orgSlug]/...
    // Folder target: src/app/(org)/[orgSlug]/page.tsx
    return NextResponse.rewrite(new URL(`/${subdomain}${pathname}`, request.url))
  }

  // Jika subdomain adalah 'admin', arahkan secara internal ke dashboard (opsional)
  if (subdomain === "admin") {
    return NextResponse.rewrite(new URL(`/dashboard${pathname}`, request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    // Jalankan middleware untuk semua rute kecuali file statis
    "/((?!_next/static|_next/image|favicon.ico|public|api).*)",
  ],
}
