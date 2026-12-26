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
  const title = `AI Reel System — Claude, Gemini & Antigravity (${priceStr})`
  const description =
    'Create viral 60fps 3D & motion reels without hiring a ₹30,000/month editor. Type 1 prompt in Claude, Google Gemini (Free Plan), Antigravity or Meta Muse — script, voiceover, 60fps scenes & SFX in minutes.'

  return {
    title,
    description,
    keywords: [
      'ai reel system',
      'claude ai reels',
      'antigravity ai reels',
      'google gemini reels',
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
          url: `${siteUrl}/images/ai-reel-system/poster-hero-frame.webp`,
          width: 960,
          height: 540,
          alt: 'AI Reel System for Google Gemini & Meta Muse - GrabNext',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | GrabNext`,
      description,
      images: [`${siteUrl}/images/ai-reel-system/poster-hero-frame.webp`],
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
            image: [`${siteUrl}/images/ai-reel-system/poster-hero-frame.webp`],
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
