export const runtime = 'edge'
import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/db'
import { isAdminSession } from '@/lib/admin-auth'
import { ensureLandingPagesTable, sanitizeLandingSlug } from '@/lib/landing-pages-db'

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        if (!(await isAdminSession())) {
            return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 })
        }
        await ensureLandingPagesTable()
        const rows = await executeQuery(
            'SELECT id, title, slug, isPublished, COALESCE(showHeader, 1) as showHeader, COALESCE(showFooter, 1) as showFooter, productIds, createdAt, updatedAt FROM landing_pages ORDER BY createdAt DESC'
        )
        return NextResponse.json(Array.isArray(rows) ? rows : [], {
            headers: { 'Cache-Control': 'no-store' }
        })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        if (!(await isAdminSession())) {
            return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 })
        }
        await ensureLandingPagesTable()
        const data = await request.json()
        const id = crypto.randomUUID()
        const now = Date.now()
        const title = (data.title || 'Untitled Page').toString().trim()
        const cleanBaseSlug = sanitizeLandingSlug(data.slug || title) || 'landing-page'
        let slug = data.slug ? cleanBaseSlug : `${cleanBaseSlug}-${id.slice(0, 6)}`

        const existing = await executeQuery('SELECT id FROM landing_pages WHERE slug = ? LIMIT 1', [slug]).catch(() => [])
        if (Array.isArray(existing) && existing.length > 0) {
            slug = `${cleanBaseSlug}-${id.slice(0, 6)}`
        }

        const showHeader = data.showHeader === undefined ? 1 : (data.showHeader ? 1 : 0)
        const showFooter = data.showFooter === undefined ? 1 : (data.showFooter ? 1 : 0)
        const isPublished = data.isPublished ? 1 : 0
        const sections = typeof data.sections === 'string' ? data.sections : JSON.stringify(data.sections || [])
        const productIds = typeof data.productIds === 'string' ? data.productIds : JSON.stringify(data.productIds || [])

        await executeQuery(
            'INSERT INTO landing_pages (id, title, slug, sections, productIds, isPublished, showHeader, showFooter, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [id, title, slug, sections, productIds, isPublished, showHeader, showFooter, now, now]
        )
        return NextResponse.json({ id, slug, showHeader, showFooter }, { status: 201 })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
