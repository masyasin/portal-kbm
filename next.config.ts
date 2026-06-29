import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Output mandiri untuk deploy VPS (PM2 menjalankan .next/standalone/server.js)
  output: "standalone",

  experimental: {
    cpus: 1,
  },

  images: {
    // Host eksternal yang dipakai untuk gambar (logo kampus, QR sertifikat)
    remotePatterns: [
      { protocol: "https", hostname: "raharja.ac.id" },
      { protocol: "https", hostname: "api.qrserver.com" },
    ],
  },

  // Security headers global (defense-in-depth)
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
    ];
  },
};

export default nextConfig;
