import { cache } from 'react'
import { executeQuery } from '@/lib/db'
import { normalizeProductData } from '@/lib/image-url'
import type { Product } from '@/lib/types'

export const AI_REEL_PRODUCT_ID = 'ai-reel-system-bundle'
export const AI_REEL_PRODUCT_SLUG = 'ai-reel-system'

export const FALLBACK_AI_REEL_PRODUCT: Product = {
  id: AI_REEL_PRODUCT_ID,
  slug: AI_REEL_PRODUCT_SLUG,
  title: 'AI Reel System for Google Gemini',
  description:
    'Add it to Google Gemini once (Mobile App or Desktop). Faster & cheaper than Claude with zero monthly paid subscription — type make me a reel about (your topic) and get a ready-to-post reel in any language.',
  price: 499,
  originalPrice: 2499,
  category: 'digital',
  tags: ['AI Reel System', 'Google Gemini', 'Gemini CLI', 'AI Reels', 'Motion Graphics'],
  imageUrl: 'https://motion.rohitautomates.com/wp-content/uploads/2026/12/how-to-use-poster-v2.webp',
  images: ['https://motion.rohitautomates.com/wp-content/uploads/2026/12/how-to-use-poster-v2.webp'],
  videoUrl: 'https://motion.rohitautomates.com/wp-content/uploads/2026/12/ai-reels-system-hero-section-video-motion.rohitautomates.mp4',
  proofImages: [
    'https://motion.rohitautomates.com/wp-content/uploads/2026/12/Claude-Skills-Whatsapp-Reviews-05-1.webp',
    'https://motion.rohitautomates.com/wp-content/uploads/2026/12/Claude-Skills-Whatsapp-Reviews-06-1.webp',
    'https://motion.rohitautomates.com/wp-content/uploads/2026/12/Claude-Skills-Whatsapp-Reviews-07-1.webp',
    'https://motion.rohitautomates.com/wp-content/uploads/2026/12/Claude-Skills-Whatsapp-Reviews-08-1.webp',
  ],
  downloadUrl: '',
  createdAt: new Date(),
  updatedAt: new Date(),
  isActive: true,
  salesCount: 1840,
  pageType: 'landing',
  lpShowHeader: false,
  lpShowFooter: false,
  createdBy: 'admin',
  enableDiscountPopup: false,
  discountPopupType: 'percentage',
  discountPopupPercent: 10,
  discountPopupAmount: 0,
  discountPopupCoupon: 'LIMITED10',
  discountPopupTimerMinutes: 10,
  discountPopupDelaySeconds: 30,
  discountPopupHeadline: '',
  metaPixelId: null,
}

function tryParse(str: string) {
  try {
    return JSON.parse(str)
  } catch {
    return []
  }
}

export function isAiReelProduct(prod?: { id?: string | null; slug?: string | null } | null): boolean {
  if (!prod) return false
  const id = String(prod.id || '').trim().toLowerCase()
  const slug = String(prod.slug || '').trim().toLowerCase()
  return id === AI_REEL_PRODUCT_ID || slug === AI_REEL_PRODUCT_SLUG || slug === 'ai-reels-system'
}

export const getAiReelProduct = cache(async (): Promise<Product> => {
  try {
    let results = await executeQuery(
      "SELECT * FROM products WHERE slug IN ('ai-reel-system', 'ai-reels-system') OR id = ? OR LOWER(title) LIKE '%ai reel system%' LIMIT 1",
      [AI_REEL_PRODUCT_ID]
    )

    if (!results || results.length === 0) {
      const now = Date.now()
      await executeQuery('ALTER TABLE products ADD COLUMN lpShowHeader INTEGER DEFAULT 1').catch(() => {})
      await executeQuery('ALTER TABLE products ADD COLUMN lpShowFooter INTEGER DEFAULT 1').catch(() => {})
      await executeQuery(
        `INSERT OR IGNORE INTO products (id, slug, title, description, price, originalPrice, category, tags, imageUrl, images, videoUrl, proofImages, downloadUrl, isActive, salesCount, pageType, lpShowHeader, lpShowFooter, createdBy, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          AI_REEL_PRODUCT_ID,
          AI_REEL_PRODUCT_SLUG,
          FALLBACK_AI_REEL_PRODUCT.title,
          FALLBACK_AI_REEL_PRODUCT.description,
          FALLBACK_AI_REEL_PRODUCT.price,
          FALLBACK_AI_REEL_PRODUCT.originalPrice,
          FALLBACK_AI_REEL_PRODUCT.category,
          JSON.stringify(FALLBACK_AI_REEL_PRODUCT.tags),
          FALLBACK_AI_REEL_PRODUCT.imageUrl,
          JSON.stringify(FALLBACK_AI_REEL_PRODUCT.images),
          FALLBACK_AI_REEL_PRODUCT.videoUrl,
          JSON.stringify(FALLBACK_AI_REEL_PRODUCT.proofImages),
          '',
          1,
          FALLBACK_AI_REEL_PRODUCT.salesCount,
          'landing',
          0,
          0,
          'admin',
          now,
          now,
        ]
      ).catch(() => {})

      results = await executeQuery(
        'SELECT * FROM products WHERE slug = ? OR id = ? LIMIT 1',
        [AI_REEL_PRODUCT_SLUG, AI_REEL_PRODUCT_ID]
      ).catch(() => [])
    }

    if (!results || results.length === 0) return FALLBACK_AI_REEL_PRODUCT

    const row = results[0]

    // Migrate auto-seeded Claude copy in D1 to Google Gemini if still present
    if (
      row.id === AI_REEL_PRODUCT_ID &&
      (String(row.title || '').includes('Claude') || String(row.description || '').includes('Claude'))
    ) {
      row.title = FALLBACK_AI_REEL_PRODUCT.title
      row.description = FALLBACK_AI_REEL_PRODUCT.description
      row.tags = JSON.stringify(FALLBACK_AI_REEL_PRODUCT.tags)
      await executeQuery(
        'UPDATE products SET title = ?, description = ?, tags = ?, updatedAt = ? WHERE id = ?',
        [row.title, row.description, row.tags, Date.now(), AI_REEL_PRODUCT_ID]
      ).catch(() => {})
    }

    const normalized = normalizeProductData({
      ...row,
      tags: row.tags ? tryParse(row.tags) : FALLBACK_AI_REEL_PRODUCT.tags,
      images: row.images ? tryParse(row.images) : row.imageUrl ? [row.imageUrl] : FALLBACK_AI_REEL_PRODUCT.images,
      proofImages: row.proofImages ? tryParse(row.proofImages) : FALLBACK_AI_REEL_PRODUCT.proofImages,
      videoUrl: row.videoUrl || FALLBACK_AI_REEL_PRODUCT.videoUrl,
      isActive: Boolean(row.isActive),
      price: row.price !== null && row.price !== undefined ? Number(row.price) : 499,
      originalPrice: row.originalPrice ? Number(row.originalPrice) : 2499,
      salesCount: Number(row.salesCount || FALLBACK_AI_REEL_PRODUCT.salesCount),
      pageType: row.pageType || 'landing',
      lpShowHeader: row.lpShowHeader === undefined || row.lpShowHeader === null ? false : Boolean(Number(row.lpShowHeader)),
      lpShowFooter: row.lpShowFooter === undefined || row.lpShowFooter === null ? false : Boolean(Number(row.lpShowFooter)),
      enableDiscountPopup: Boolean(row.enableDiscountPopup),
      discountPopupType: row.discountPopupType || 'percentage',
      discountPopupPercent: Number(row.discountPopupPercent ?? 10),
      discountPopupAmount: Number(row.discountPopupAmount ?? 0),
      discountPopupCoupon: row.discountPopupCoupon || 'LIMITED10',
      discountPopupTimerMinutes: Number(row.discountPopupTimerMinutes ?? 10),
      discountPopupDelaySeconds: Number(row.discountPopupDelaySeconds ?? 30),
      discountPopupHeadline: row.discountPopupHeadline || '',
      metaPixelId: row.metaPixelId || null,
    }) as Product

    delete (normalized as any).downloadUrl
    return normalized
  } catch {
    return FALLBACK_AI_REEL_PRODUCT
  }
})
