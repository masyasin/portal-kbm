import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTenantBySubdomain, safeUrl, portalUrl } from "@/lib/tenant"
import OrgHeader from "./_components/org-header"
import OrgFooter from "./_components/org-footer"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ orgSlug: string }>
}): Promise<Metadata> {
  const { orgSlug } = await params
  const org = await getTenantBySubdomain(orgSlug)
  if (!org) return { title: "Organisasi tidak ditemukan" }
  return {
    title: { default: org.name, template: `%s | ${org.name}` },
    description: org.description || `Situs resmi ${org.name} — Universitas Raharja.`,
    openGraph: {
      title: org.name,
      description: org.description || `Situs resmi ${org.name} — Universitas Raharja.`,
      type: "website",
      locale: "id_ID",
    },
  }
}

export default async function OrgLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ orgSlug: string }>
}) {
  const { orgSlug } = await params
  const org = await getTenantBySubdomain(orgSlug)

  if (!org || !org.active) {
    notFound()
  }

  const logoUrl = safeUrl(org.logo)

  return (
    <div className="flex flex-col min-h-screen">
      <OrgHeader name={org.name} logoUrl={logoUrl} loginUrl={portalUrl("/login")} />
      <div className="flex-1 flex flex-col">{children}</div>
      <OrgFooter name={org.name} />
    </div>
  )
}
