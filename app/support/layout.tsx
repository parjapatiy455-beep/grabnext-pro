import type { Metadata } from "next"
import { getSiteUrl } from "@/lib/site"

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl()
  const pageUrl = `${siteUrl}/support`

  return {
    title: "AI Support Chat - Instant Help",
    description:
      "Get instant help with Grabnext digital downloads, orders, payments, and installation directly on our website with AI Support Chat and live human assistance.",
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: "AI Support Chat | Grabnext",
      description:
        "Resolve order, download, and setup questions instantly on Grabnext with our AI Support Assistant and human support team.",
      url: pageUrl,
      type: "website",
      siteName: "Grabnext",
    },
  }
}

export default function SupportLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
