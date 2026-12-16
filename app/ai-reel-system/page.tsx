export const runtime = 'edge'
export const dynamic = 'force-dynamic'

import type { Metadata } from 'next'
import { getSiteUrl } from '@/lib/site'
import { getAiReelProduct } from '@/lib/ai-reel-product'
import { AiReelClient } from './ai-reel-client'

export async function generateMetadata(): Promise<Metadata> {
  const product = await getAiReelProduct()
  const siteUrl = getSiteUrl()
  const canonicalUrl = `${siteUrl}/ai-reel-system`
  const priceStr = `₹${product.price}`
  const title = `AI Reel System for Google Gemini - ${priceStr}`
  const description =
    'Type one line in Google Gemini (Mobile App or Desktop) and generate the entire reel: script, AI voiceover, motion graphics, kinetic captions, and music. Zero Claude monthly subscription — faster, cheaper, one-time payment with lifetime access.'

  return {
    title,
    description,
    keywords: [
      'ai reel system',
      'google gemini reels',
      'gemini cli reels',
      'ai animated reels',
      'faceless reel automation',
      'grabnext ai reel system',
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | GrabNext`,
      description,
      url: canonicalUrl,
      siteName: 'GrabNext',
      locale: 'en_IN',
      type: 'website',
      images: [
        {
          url: 'https://motion.rohitautomates.com/wp-content/uploads/2026/12/how-to-use-poster-v2.webp',
          width: 1200,
          height: 675,
          alt: 'AI Reel System for Google Gemini - GrabNext',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | GrabNext`,
      description,
      images: ['https://motion.rohitautomates.com/wp-content/uploads/2026/12/how-to-use-poster-v2.webp'],
    },
    robots: {
      index: true,
      follow: true,
    },
  }
}

export default async function AiReelSystemPage() {
  const product = await getAiReelProduct()
  const siteUrl = getSiteUrl()
  const productUrl = `${siteUrl}/ai-reel-system`

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org/',
            '@type': 'Product',
            name: product.title,
            description: product.description,
            image: ['https://motion.rohitautomates.com/wp-content/uploads/2026/12/how-to-use-poster-v2.webp'],
            sku: 'ai-reel-system',
            mpn: product.id,
            brand: { '@type': 'Brand', name: 'GrabNext' },
            url: productUrl,
            offers: {
              '@type': 'Offer',
              url: productUrl,
              priceCurrency: 'INR',
              price: product.price,
              availability: 'https://schema.org/InStock',
              itemCondition: 'https://schema.org/NewCondition',
            },
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: '4.92',
              reviewCount: 1840,
              bestRating: '5',
              worstRating: '1',
            },
          }),
        }}
      />
      <AiReelClient initialProduct={product} />
    </>
  )
}
