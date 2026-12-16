"use client"

import { useEffect, useRef } from 'react'
import { RenderSection } from '@/app/products/[id]/landing-page-view'
import { LandingHtmlRenderer, interpolateLandingText } from '@/components/landing-html-renderer'
import { trackViewContent } from '@/lib/pixel'

interface Props {
    htmlContent?: string | null
    sections: any[]
    product: any
}

function interpolateProductData(value: any, product: any): any {
    if (typeof value === 'string') {
        return interpolateLandingText(value, product)
    }
    if (Array.isArray(value)) {
        return value.map(item => interpolateProductData(item, product))
    }
    if (value && typeof value === 'object') {
        const result: any = {}
        for (const key in value) {
            result[key] = interpolateProductData(value[key], product)
        }
        return result
    }
    return value
}

export default function LandingPagePublicView({ htmlContent, sections, product }: Props) {
    const trackedViewRef = useRef<string | null>(null)

    // Track Meta Pixel ViewContent once when landing page product is loaded (strict pixel isolation)
    useEffect(() => {
        if (product && product.id && product.id !== 'lp-dummy' && trackedViewRef.current !== product.id) {
            trackedViewRef.current = product.id
            try {
                trackViewContent(
                    {
                        content_name: product.title || "Landing Page Offer",
                        content_ids: [product.id],
                        contents: [{ id: product.id, quantity: 1, item_price: Number(product.price) || 0 }],
                        value: Number(product.price) || 0,
                        currency: "INR",
                    },
                    undefined,
                    product.metaPixelId || null
                )
            } catch (e) {
                console.error("ViewContent tracking error", e)
            }

            fetch('/api/lp/analytics', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    productId: product.id,
                    productSlug: product.slug || '',
                    event: 'view',
                }),
            }).catch(() => {})
        }
    }, [product])

    if (typeof htmlContent === 'string' && htmlContent.trim().length > 0) {
        return <LandingHtmlRenderer html={htmlContent} product={product} />
    }

    if (!sections || (Array.isArray(sections) && sections.length === 0)) {
        return (
            <div className="flex items-center justify-center py-24 text-gray-400">
                <p className="text-lg">This landing page has no content yet.</p>
            </div>
        )
    }

    if (typeof sections === 'string') {
        return <LandingHtmlRenderer html={sections} product={product} />
    }

    return (
        <>
            {sections.map((sec: any) => {
                const processedSec = interpolateProductData(sec, product)
                return <RenderSection key={sec.id} section={processedSec} product={product} />
            })}
        </>
    )
}

// Uses RootLayout's CartProvider directly so CartDrawer & checkout sync properly
export function LandingPagePublicWrapper(props: Props) {
    return <LandingPagePublicView {...props} />
}
