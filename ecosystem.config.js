// Konfigurasi PM2 untuk menjalankan build standalone Next.js di VPS.
// Jalankan: pm2 start ecosystem.config.js
//
// Prasyarat (lihat docs/DEPLOY.md):
//   pnpm build
//   cp -r .next/static .next/standalone/.next/static
//   cp -r public .next/standalone/public
module.exports = {
  apps: [
    {
      name: "kbm-raharja",
      script: ".next/standalone/server.js",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        HOSTNAME: "127.0.0.1",
      },
      max_memory_restart: "512M",
      autorestart: true,
    },
  ],
}
