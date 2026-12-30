/**
 * Image URL normalization helper.
 * Automatically rewrites any blocked or legacy Vercel Blob storage URLs
 * to local Cloudflare CDN static assets under `/products/...`.
 */

const VERCEL_BLOB_PRODUCTS_REGEX = /^https?:\/\/[a-zA-Z0-9_\-\.]+\.public\.blob\.vercel-storage\.com\/products\/(.+)$/i

const LEGACY_PUBLIC_PRODUCT_FILES = new Set([
  '1789566826810-banner-bb83b99c-0003-4dd8-8793-b9f309a40aea.webp',
  '1789566897885-product-420947b0.webp',
  '1789566904882-product-8a006080.webp',
  '1789566914587-product-e4c207e2.webp',
  '1789566919633-product-41acf0e8.webp',
  '1789566923095-product-c5c2cd16.webp',
  '1789566925323-product-f719c5da.webp',
  '1789566931150-product-fa5149d2.webp',
  '1789566940417-product-b62fe78c.webp',
  '1789566947867-product-cf1b233a.webp',
  '1789566953612-product-a592f166.png',
  '1789566962818-product-56c27d2c.webp',
  '1789566972322-product-6ae9d21d.webp',
  '1791267752725-GrabNext_CorelDRAW_2026_Promo_Box.webp',
  '1794300965363-starter-2026-16-10-08-10-6.webp',
  '1794588010641-1000052509.webp',
  '1794588147235-1000052509.webp',
  '1794620987454-1000052550.webp',
  '1794910408954-user_feedback_.webp',
  '1794910433034-user_feedback_2.webp',
  '1794910741174-capcut_pro_.webp',
  'ai-reel-system-logo.webp',
])

export function normalizeImageUrl(url: string | null | undefined): string {
  if (!url || typeof url !== 'string') return ''
  let trimmed = url.trim().replace(/^["']+|["']+$/g, '')
  if (!trimmed) return ''

  // Map legacy spaced filename `AI Reel System logo.webp` to URL-safe static path on Cloudflare Pages
  if (/ai(%20| )reel(%20| )system(%20| )logo\.webp$/i.test(trimmed)) {
    return '/products/ai-reel-system-logo.webp'
  }

  // Only rewrite Vercel Blob URLs to local `/products/...` if that exact static asset exists in `public/products/`
  const blobMatch = trimmed.match(VERCEL_BLOB_PRODUCTS_REGEX)
  if (blobMatch && blobMatch[1]) {
    const rawName = blobMatch[1].split('?')[0]
    let decodedName = rawName
    try {
      decodedName = decodeURIComponent(rawName)
    } catch {}
    if (LEGACY_PUBLIC_PRODUCT_FILES.has(decodedName) || LEGACY_PUBLIC_PRODUCT_FILES.has(rawName)) {
      return `/products/${encodeURIComponent(decodedName).replace(/%2F/gi, '/')}`
    }
    return trimmed
  }

  // Normalize same-origin production URLs to relative paths so assets work across prod, previews & localhost
  if (/^https?:\/\/(www\.)?grabnext\.(pages\.dev|in|com)\//i.test(trimmed)) {
    trimmed = trimmed.replace(/^https?:\/\/(www\.)?grabnext\.(pages\.dev|in|com)/i, '')
  }

  // Normalize bare local product paths missing leading slash
  if (trimmed.startsWith('products/') || trimmed.startsWith('images/')) {
    trimmed = `/${trimmed}`
  }

  // Encode raw spaces in local paths safely
  if (trimmed.startsWith('/') && trimmed.includes(' ')) {
    trimmed = trimmed.replace(/ /g, '%20')
  }

  return trimmed
}

export function normalizeImageArray(images: any): string[] {
  if (!images) return []
  let arr: any[] = []
  if (Array.isArray(images)) {
    arr = images
  } else if (typeof images === 'string') {
    try {
      const parsed = JSON.parse(images)
      arr = Array.isArray(parsed) ? parsed : [parsed]
    } catch {
      arr = [images]
    }
  }
  return arr.map((item) => normalizeImageUrl(item)).filter(Boolean)
}

export function normalizeHtmlContent(html: string | null | undefined): string {
  if (!html || typeof html !== 'string') return ''
  let out = html.replace(
    /https?:\/\/[a-zA-Z0-9_\-\.]+\.public\.blob\.vercel-storage\.com\/products\/([^\s"'<>]+)/gi,
    (fullMatch, rawName) => {
      const cleanName = String(rawName).split('?')[0]
      let decoded = cleanName
      try { decoded = decodeURIComponent(cleanName) } catch {}
      if (LEGACY_PUBLIC_PRODUCT_FILES.has(decoded) || LEGACY_PUBLIC_PRODUCT_FILES.has(cleanName)) {
        return `/products/${encodeURIComponent(decoded)}`
      }
      return fullMatch
    }
  )

  // If admin pasted a complete HTML document (<!DOCTYPE html> / <html> / <body>),
  // extract <style> tags + <body> contents and scope global html/body selectors so store layout stays intact.
  if (/<body[\s>]/i.test(out) || /<!doctype/i.test(out) || /<html[\s>]/i.test(out)) {
    const styles: string[] = []
    out.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (match, css) => {
      const scopedCss = css
        .replace(/(^|[},\n\r])\s*(html|body)\b/gi, '$1 .product-description')
      styles.push(`<style>${scopedCss}</style>`)
      return ''
    })
    const bodyMatch = out.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)
    const bodyHtml = bodyMatch
      ? bodyMatch[1]
      : out
          .replace(/<!doctype[^>]*>/gi, '')
          .replace(/<\/?(html|head|body)[^>]*>/gi, '')
          .replace(/<title[^>]*>[\s\S]*?<\/title>/gi, '')
          .replace(/<meta[^>]*>/gi, '')
          .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    out = `${styles.join('\n')}\n${bodyHtml}`.trim()
  }

  return out
}

export function normalizeProductData<T extends Record<string, any>>(p: T): T {
  if (!p) return p
  
  const rawImages = p.images ? (Array.isArray(p.images) ? p.images : (() => { try { return JSON.parse(p.images) } catch { return [] } })()) : []
  const normImages = normalizeImageArray(rawImages)
  const normImageUrl = normalizeImageUrl(p.imageUrl) || normImages[0] || ''

  const rawProof = p.proofImages ? (Array.isArray(p.proofImages) ? p.proofImages : (() => { try { return JSON.parse(p.proofImages) } catch { return [] } })()) : []
  const normProof = normalizeImageArray(rawProof)

  return {
    ...p,
    imageUrl: normImageUrl,
    images: normImages.length > 0 ? normImages : (normImageUrl ? [normImageUrl] : []),
    proofImages: normProof,
    description: normalizeHtmlContent(p.description),
  }
}
