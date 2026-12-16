import { Metadata } from 'next'
import { executeQuery } from '@/lib/db'
import { StoreHeader } from '@/components/store-header'
import { Footer } from '@/components/footer'
import { LandingPagePublicWrapper } from './public-view'
import { ensureLandingPagesTable, parseLandingContent } from '@/lib/landing-pages-db'
import { normalizeProductData } from '@/lib/image-url'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
    try {
        await ensureLandingPagesTable()
        const rows = await executeQuery('SELECT title, isPublished FROM landing_pages WHERE slug = ?', [params.slug])
        const page = Array.isArray(rows) ? rows[0] : null
        if (!page || !page.isPublished) return { title: 'Page Not Found | GrabNext' }
        return {
            title: `${page.title} | GrabNext`,
            description: `${page.title} — exclusive offer on GrabNext`,
        }
    } catch {
        return { title: 'GrabNext' }
    }
}

export default async function PublicLandingPage({ params }: { params: { slug: string } }) {
    let page: any = null
    let mainProduct: any = { id: 'lp-dummy', title: 'Product', price: 0 }

    try {
        await ensureLandingPagesTable()
        const rows = await executeQuery('SELECT * FROM landing_pages WHERE slug = ? AND isPublished = 1', [params.slug])
        page = Array.isArray(rows) ? rows[0] : null
    } catch (e) {
        console.error('[LP Public] load error', e)
    }

    if (!page) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col">
                <StoreHeader />
                <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                    <div className="text-5xl mb-4">🔍</div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">Page Not Found</h1>
                    <p className="text-gray-500 max-w-sm">This landing page doesn&apos;t exist or has been unpublished.</p>
                </div>
                <Footer />
            </div>
        )
    }

    const { htmlContent, sections } = parseLandingContent(page.sections)
    const showHeader = page.showHeader === undefined || page.showHeader === null ? true : Boolean(Number(page.showHeader))
    const showFooter = page.showFooter === undefined || page.showFooter === null ? true : Boolean(Number(page.showFooter))

    // Load linked products
    try {
        if (page.productIds) {
            const ids = JSON.parse(page.productIds)
            if (Array.isArray(ids) && ids.length > 0) {
                const placeholders = ids.map(() => '?').join(',')
                const prodRows = await executeQuery(`SELECT * FROM products WHERE id IN (${placeholders})`, ids)
                const products = Array.isArray(prodRows) ? prodRows : []
                if (products[0]) {
                    const row = products[0]
                    mainProduct = normalizeProductData({
                        ...row,
                        tags: typeof row.tags === 'string' ? (() => { try { return JSON.parse(row.tags) } catch { return [] } })() : [],
                        images: typeof row.images === 'string' ? (() => { try { return JSON.parse(row.images) } catch { return row.imageUrl ? [row.imageUrl] : [] } })() : (row.imageUrl ? [row.imageUrl] : []),
                        price: Number(row.price) || 0,
                        originalPrice: row.originalPrice ? Number(row.originalPrice) : null,
                        isActive: Boolean(row.isActive),
                        metaPixelId: row.metaPixelId || null,
                    })
                    delete mainProduct.downloadUrl
                }
            }
        }
    } catch { }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            {showHeader && <StoreHeader />}
            <main className="flex-1">
                <LandingPagePublicWrapper
                    htmlContent={htmlContent}
                    sections={sections}
                    product={mainProduct}
                />
            </main>
            {showFooter && <Footer />}
        </div>
    )
}
