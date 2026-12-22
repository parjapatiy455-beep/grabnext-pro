export const runtime = "edge"
export const dynamic = "force-dynamic"

import { cache } from "react"
import type { Metadata } from "next"
import { executeQuery } from "@/lib/db"
import { Product } from "@/lib/types"
import { getSiteUrl } from "@/lib/site"
import { normalizeProductData } from "@/lib/image-url"
import { CP_LANDING_ID, CP_LANDING_SLUGS } from "@/lib/capcut-offer"
import { CpLandingClient } from "./cp-landing-client"

const CAPCUT_PRODUCT_SLUG = "capcut"

const FALLBACK_CAPCUT_PRODUCT: Product = {
  id: CP_LANDING_ID,
  slug: CAPCUT_PRODUCT_SLUG,
  title: "Capcut Pro for Android Windows",
  description:
    "Take your video editing further with CapCut Pro for Android and Windows PC. Premium editing tools, creative effects and AI features, set up in minutes.",
  price: 199,
  originalPrice: 499,
  category: "general",
  tags: ["CapCut Pro", "CapCut Windows", "CapCut Android", "No VPN"],
  imageUrl: "/products/1789566923095-product-c5c2cd16.webp",
  images: ["/products/1789566923095-product-c5c2cd16.webp"],
  videoUrl: "",
  proofImages: [
    "/images/capcut-pro/proof-wa-1.jpg",
    "/images/capcut-pro/proof-wa-2.jpg",
    "/images/capcut-pro/proof-wa-3.jpg",
    "/images/capcut-pro/proof-wa-4.jpg",
  ],
  downloadUrl: "",
  createdAt: new Date(),
  updatedAt: new Date(),
  isActive: true,
  salesCount: 0,
  pageType: "shop",
  createdBy: "admin",
  enableDiscountPopup: false,
  discountPopupType: "percentage",
  discountPopupPercent: 50,
  discountPopupAmount: 0,
  discountPopupCoupon: "SAVE50",
  discountPopupTimerMinutes: 10,
  discountPopupDelaySeconds: 30,
  discountPopupHeadline: "",
  metaPixelId: null,
}

function tryParse(str: string) {
  try {
    return JSON.parse(str)
  } catch {
    return []
  }
}

const getLinkedCapcutProduct = cache(async (): Promise<Product> => {
  try {
    let results = await executeQuery("SELECT * FROM products WHERE slug = ? LIMIT 1", [
      CAPCUT_PRODUCT_SLUG,
    ])
    if (!results || results.length === 0) {
      results = await executeQuery("SELECT * FROM products WHERE id = ? LIMIT 1", [
        CP_LANDING_ID,
      ])
    }
    if (!results || results.length === 0) {
      try {
        results = await executeQuery(
          "SELECT p.* FROM products p INNER JOIN product_slug_redirects r ON r.productId = p.id WHERE r.oldSlug = ? LIMIT 1",
          [CAPCUT_PRODUCT_SLUG]
        )
      } catch {}
    }
    if (!results || results.length === 0) {
      results = await executeQuery("SELECT * FROM products WHERE slug = ? LIMIT 1", [
        CP_LANDING_SLUGS[1],
      ])
    }
    if (!results || results.length === 0) {
      return FALLBACK_CAPCUT_PRODUCT
    }

    const row = results[0]
    const normalized = normalizeProductData({
      ...row,
      slug: row.slug || CAPCUT_PRODUCT_SLUG,
      tags: row.tags ? tryParse(row.tags) : FALLBACK_CAPCUT_PRODUCT.tags,
      images: row.images ? tryParse(row.images) : row.imageUrl ? [row.imageUrl] : [],
      proofImages: row.proofImages ? tryParse(row.proofImages) : [],
      videoUrl: row.videoUrl || "",
      isActive: Boolean(row.isActive),
      price: row.price !== null && row.price !== undefined ? Number(row.price) : 199,
      originalPrice:
        row.originalPrice !== null && row.originalPrice !== undefined
          ? Number(row.originalPrice)
          : 499,
      salesCount: Number(row.salesCount || 0),
      pageType: row.pageType || "shop",
      enableDiscountPopup: Boolean(row.enableDiscountPopup),
      discountPopupType: row.discountPopupType || "percentage",
      discountPopupPercent: Number(row.discountPopupPercent ?? 50),
      discountPopupAmount: Number(row.discountPopupAmount ?? 0),
      discountPopupCoupon: row.discountPopupCoupon || "SAVE50",
      discountPopupTimerMinutes: Number(row.discountPopupTimerMinutes ?? 10),
      discountPopupDelaySeconds: Number(row.discountPopupDelaySeconds ?? 30),
      discountPopupHeadline: row.discountPopupHeadline || "",
      metaPixelId: row.metaPixelId || null,
    }) as Product

    // Never expose paid downloadUrl in public SSR payload
    delete (normalized as any).downloadUrl
    return normalized
  } catch (err) {
    console.error("Failed to fetch capcut product for /cp:", err)
    return FALLBACK_CAPCUT_PRODUCT
  }
})

export async function generateMetadata(): Promise<Metadata> {
  const product = await getLinkedCapcutProduct()
  const siteUrl = getSiteUrl()
  const canonicalUrl = `${siteUrl}/cp`
  const priceStr = `₹${product.price}`
  const title = `CapCut Pro — Android + Windows PC (${priceStr})`
  const description = `Take your video editing further with CapCut Pro for Android and Windows PC. One-time ${priceStr} payment, premium effects, AI captions, 4K export and instant access.`

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | Grabnext`,
      description,
      url: canonicalUrl,
      siteName: "Grabnext",
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: `${siteUrl}/images/cp/hero-interface.jpg`,
          width: 900,
          height: 533,
          alt: "CapCut Pro for Android and Windows PC",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | GrabNext`,
      description,
      images: [`${siteUrl}/images/cp/hero-interface.jpg`],
    },
    robots: {
      index: true,
      follow: true,
    },
  }
}

export default async function CpLandingPage() {
  const product = await getLinkedCapcutProduct()
  const siteUrl = getSiteUrl()
  const pageUrl = `${siteUrl}/cp`

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org/",
            "@type": "Product",
            name: product.title,
            description:
              "CapCut Pro for Android and Windows PC with premium editing tools, AI captions, background removal, 4K export and instant delivery.",
            image: [
              `${siteUrl}/images/cp/hero-interface.jpg`,
              `${siteUrl}/images/cp/preview-laptop.jpg`,
            ],
            sku: product.slug || CAPCUT_PRODUCT_SLUG,
            mpn: product.id,
            brand: { "@type": "Brand", name: "GrabNext" },
            url: pageUrl,
            offers: {
              "@type": "Offer",
              url: pageUrl,
              priceCurrency: "INR",
              price: product.price,
              availability: product.isActive
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
              itemCondition: "https://schema.org/NewCondition",
            },
          }),
        }}
      />
      <CpLandingClient initialProduct={product} />
    </>
  )
}
