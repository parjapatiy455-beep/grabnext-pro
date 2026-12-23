export const runtime = "edge"
export const dynamic = "force-dynamic"

import { cache } from "react"
import type { Metadata } from "next"
import { executeQuery } from "@/lib/db"
import { Product } from "@/lib/types"
import { getSiteUrl } from "@/lib/site"
import { normalizeProductData } from "@/lib/image-url"
import { ClaudeSkillClient } from "./claude-skill-client"

const CLAUDE_SKILL_ID = "claude-skill-ai-reel-system"
const CLAUDE_SKILL_SLUG = "claude-skill"

const FALLBACK_CLAUDE_SKILL_PRODUCT: Product = {
  id: CLAUDE_SKILL_ID,
  slug: CLAUDE_SKILL_SLUG,
  title: "AI Reel System for Claude Code",
  description:
    "Add it to Claude Code once. Type one line and get a ready-to-post animated reel with script, voiceover, motion graphics, captions and music, in any language. Includes setup video guide & 5,000+ ChatGPT prompts free.",
  price: 449,
  originalPrice: 2499,
  category: "digital",
  tags: ["Claude Code", "Claude Skills", "AI Reel System", "Motion Graphics", "Reels"],
  imageUrl: "/images/claude-skill/poster-tutorial.webp",
  images: ["/images/claude-skill/poster-tutorial.webp"],
  videoUrl: "/videos/claude-skill/hero-demo.mp4",
  proofImages: [
    "/images/claude-skill/wa-review-1.webp",
    "/images/claude-skill/wa-review-2.webp",
    "/images/claude-skill/wa-review-3.webp",
    "/images/claude-skill/wa-review-4.webp",
  ],
  downloadUrl: "",
  createdAt: new Date(),
  updatedAt: new Date(),
  isActive: true,
  salesCount: 1420,
  pageType: "landing",
  lpShowHeader: false,
  lpShowFooter: false,
  createdBy: "admin",
  enableDiscountPopup: false,
  discountPopupType: "percentage",
  discountPopupPercent: 10,
  discountPopupAmount: 0,
  discountPopupCoupon: "LIMITED10",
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

const getClaudeSkillProduct = cache(async (): Promise<Product> => {
  try {
    let results = await executeQuery("SELECT * FROM products WHERE slug = ? OR id = ? LIMIT 1", [
      CLAUDE_SKILL_SLUG,
      CLAUDE_SKILL_ID,
    ])

    // Auto-create dedicated D1 product row priced at ₹449 so checkout always matches /claude-skill
    if (!results || results.length === 0) {
      const now = Date.now()
      await executeQuery("ALTER TABLE products ADD COLUMN lpShowHeader INTEGER DEFAULT 1").catch(() => {})
      await executeQuery("ALTER TABLE products ADD COLUMN lpShowFooter INTEGER DEFAULT 1").catch(() => {})
      await executeQuery(
        `INSERT OR IGNORE INTO products (id, slug, title, description, price, originalPrice, category, tags, imageUrl, images, videoUrl, proofImages, downloadUrl, isActive, salesCount, pageType, lpShowHeader, lpShowFooter, createdBy, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          CLAUDE_SKILL_ID,
          CLAUDE_SKILL_SLUG,
          FALLBACK_CLAUDE_SKILL_PRODUCT.title,
          FALLBACK_CLAUDE_SKILL_PRODUCT.description,
          449,
          2499,
          FALLBACK_CLAUDE_SKILL_PRODUCT.category,
          JSON.stringify(FALLBACK_CLAUDE_SKILL_PRODUCT.tags),
          FALLBACK_CLAUDE_SKILL_PRODUCT.imageUrl,
          JSON.stringify(FALLBACK_CLAUDE_SKILL_PRODUCT.images),
          FALLBACK_CLAUDE_SKILL_PRODUCT.videoUrl,
          JSON.stringify(FALLBACK_CLAUDE_SKILL_PRODUCT.proofImages),
          "",
          1,
          FALLBACK_CLAUDE_SKILL_PRODUCT.salesCount,
          "landing",
          0,
          0,
          "admin",
          now,
          now,
        ]
      ).catch(() => {})

      results = await executeQuery("SELECT * FROM products WHERE slug = ? OR id = ? LIMIT 1", [
        CLAUDE_SKILL_SLUG,
        CLAUDE_SKILL_ID,
      ]).catch(() => [])
    }

    if (!results || results.length === 0) return FALLBACK_CLAUDE_SKILL_PRODUCT

    const row = results[0]
    const normalized = normalizeProductData({
      ...row,
      slug: row.slug || CLAUDE_SKILL_SLUG,
      tags: row.tags ? tryParse(row.tags) : FALLBACK_CLAUDE_SKILL_PRODUCT.tags,
      images: row.images
        ? tryParse(row.images)
        : row.imageUrl
        ? [row.imageUrl]
        : FALLBACK_CLAUDE_SKILL_PRODUCT.images,
      proofImages: row.proofImages ? tryParse(row.proofImages) : FALLBACK_CLAUDE_SKILL_PRODUCT.proofImages,
      videoUrl: row.videoUrl || FALLBACK_CLAUDE_SKILL_PRODUCT.videoUrl,
      isActive: Boolean(row.isActive),
      price: row.price !== null && row.price !== undefined ? Number(row.price) : 449,
      originalPrice: row.originalPrice ? Number(row.originalPrice) : 2499,
      salesCount: Number(row.salesCount || FALLBACK_CLAUDE_SKILL_PRODUCT.salesCount),
      pageType: row.pageType || "landing",
      enableDiscountPopup: Boolean(row.enableDiscountPopup),
      discountPopupType: row.discountPopupType || "percentage",
      discountPopupPercent: Number(row.discountPopupPercent ?? 10),
      discountPopupAmount: Number(row.discountPopupAmount ?? 0),
      discountPopupCoupon: row.discountPopupCoupon || "LIMITED10",
      discountPopupTimerMinutes: Number(row.discountPopupTimerMinutes ?? 10),
      discountPopupDelaySeconds: Number(row.discountPopupDelaySeconds ?? 30),
      discountPopupHeadline: row.discountPopupHeadline || "",
      metaPixelId: row.metaPixelId || null,
    }) as Product

    delete (normalized as any).downloadUrl
    return normalized
  } catch (err) {
    console.error("Failed to fetch claude-skill product:", err)
    return FALLBACK_CLAUDE_SKILL_PRODUCT
  }
})

export async function generateMetadata(): Promise<Metadata> {
  const product = await getClaudeSkillProduct()
  const siteUrl = getSiteUrl()
  const canonicalUrl = `${siteUrl}/claude-skill`
  const priceStr = `₹${product.price}`
  const title = `AI Reel System for Claude Code - ${priceStr}`
  const description =
    "Type one line in Claude Code and get a ready-to-post animated reel with script, AI voiceover, motion graphics, captions & music. One-time payment with lifetime access."

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | GrabNext`,
      description,
      url: canonicalUrl,
      siteName: "GrabNext",
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: `${siteUrl}/images/claude-skill/poster-tutorial.webp`,
          width: 1200,
          height: 675,
          alt: "AI Reel System for Claude Code - GrabNext",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | GrabNext`,
      description,
      images: [`${siteUrl}/images/claude-skill/poster-tutorial.webp`],
    },
    robots: {
      index: true,
      follow: true,
    },
  }
}

export default async function ClaudeSkillPage() {
  const product = await getClaudeSkillProduct()
  const siteUrl = getSiteUrl()
  const pageUrl = `${siteUrl}/claude-skill`

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org/",
            "@type": "Product",
            name: product.title,
            description: product.description,
            image: [`${siteUrl}/images/claude-skill/poster-tutorial.webp`],
            sku: product.slug || CLAUDE_SKILL_SLUG,
            mpn: product.id,
            brand: { "@type": "Brand", name: "GrabNext" },
            url: pageUrl,
            offers: {
              "@type": "Offer",
              url: pageUrl,
              priceCurrency: "INR",
              price: product.price,
              availability: "https://schema.org/InStock",
              itemCondition: "https://schema.org/NewCondition",
            },
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: "4.92",
              reviewCount: 1420,
              bestRating: "5",
              worstRating: "1",
            },
          }),
        }}
      />
      <ClaudeSkillClient initialProduct={product} />
    </>
  )
}
