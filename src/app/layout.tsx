import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
const BASE_URL = `${ROOT_DOMAIN.includes("localhost") ? "http" : "https"}://${ROOT_DOMAIN}`;

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "KBM Universitas Raharja — Portal Organisasi & E-Voting",
    template: "%s | KBM Universitas Raharja",
  },
  description:
    "Portal resmi Keluarga Besar Mahasiswa (KBM) Universitas Raharja. Akses informasi organisasi, berita, blog, aspirasi, dan bilik suara e-voting Pemira.",
  applicationName: "KBM Universitas Raharja",
  keywords: ["KBM", "Universitas Raharja", "BEM", "DEMA", "HMJ", "UKM", "Pemira", "E-Voting", "organisasi mahasiswa"],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "KBM Universitas Raharja",
    title: "KBM Universitas Raharja — Portal Organisasi & E-Voting",
    description:
      "Portal resmi Keluarga Besar Mahasiswa Universitas Raharja: organisasi, berita, blog, aspirasi, dan e-voting Pemira.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${jakarta.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-primary/20 selection:text-primary">
        {children}
      </body>
    </html>
  );
}
