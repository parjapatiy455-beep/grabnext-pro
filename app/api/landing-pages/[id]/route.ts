export const runtime = 'edge'
import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/db'
import { isAdminSession } from '@/lib/admin-auth'
import { ensureLandingPagesTable, sanitizeLandingSlug } from '@/lib/landing-pages-db'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        if (!(await isAdminSession())) {
            return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 })
        }
        await ensureLandingPagesTable()
        const rows = await executeQuery('SELECT * FROM landing_pages WHERE id = ?', [params.id])
        const page = Array.isArray(rows) ? rows[0] : null
        if (!page) return NextResponse.json({ error: 'Not found' }, { status: 404 })
        return NextResponse.json({
            ...page,
            showHeader: page.showHeader === undefined || page.showHeader === null ? 1 : Number(page.showHeader),
            showFooter: page.showFooter === undefined || page.showFooter === null ? 1 : Number(page.showFooter),
        }, { headers: { 'Cache-Control': 'no-store' } })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        if (!(await isAdminSession())) {
            return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 })
        }
        await ensureLandingPagesTable()
        const data = await request.json()
        const now = Date.now()

        const existingRows = await executeQuery('SELECT * FROM landing_pages WHERE id = ? LIMIT 1', [params.id])
        const existing = Array.isArray(existingRows) ? existingRows[0] : null
        if (!existing) return NextResponse.json({ error: 'Landing page not found' }, { status: 404 })

        const cleanSlug = data.slug !== undefined
            ? (sanitizeLandingSlug(data.slug) || existing.slug)
            : existing.slug

        if (cleanSlug && cleanSlug !== existing.slug) {
            const dup = await executeQuery('SELECT id FROM landing_pages WHERE slug = ? AND id != ? LIMIT 1', [cleanSlug, params.id]).catch(() => [])
            if (Array.isArray(dup) && dup.length > 0) {
                return NextResponse.json({ error: 'This URL slug is already used by another landing page.' }, { status: 409 })
            }
        }

        const nextSections = data.sections !== undefined
            ? (typeof data.sections === 'string' ? data.sections : JSON.stringify(data.sections))
            : existing.sections
        const nextProductIds = data.productIds !== undefined
            ? (typeof data.productIds === 'string' ? data.productIds : JSON.stringify(data.productIds || []))
            : existing.productIds
        const nextPublished = data.isPublished !== undefined ? (data.isPublished ? 1 : 0) : existing.isPublished
        const nextShowHeader = data.showHeader !== undefined ? (data.showHeader ? 1 : 0) : (existing.showHeader ?? 1)
        const nextShowFooter = data.showFooter !== undefined ? (data.showFooter ? 1 : 0) : (existing.showFooter ?? 1)

        await executeQuery(
            'UPDATE landing_pages SET title=?, slug=?, sections=?, productIds=?, isPublished=?, showHeader=?, showFooter=?, updatedAt=? WHERE id=?',
            [
                data.title !== undefined ? String(data.title).trim() || existing.title : existing.title,
                cleanSlug,
                nextSections,
                nextProductIds,
                nextPublished,
                nextShowHeader,
                nextShowFooter,
                now,
                params.id
            ]
        )
        return NextResponse.json({
            success: true,
            slug: cleanSlug,
            isPublished: nextPublished,
            showHeader: nextShowHeader,
            showFooter: nextShowFooter,
        })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        if (!(await isAdminSession())) {
            return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 })
        }
        await ensureLandingPagesTable()
        const data = await request.json()
        const now = Date.now()

        const existingRows = await executeQuery('SELECT * FROM landing_pages WHERE id = ? LIMIT 1', [params.id])
        const existing = Array.isArray(existingRows) ? existingRows[0] : null
        if (!existing) return NextResponse.json({ error: 'Landing page not found' }, { status: 404 })

        const sets: string[] = []
        const vals: any[] = []
        const result: Record<string, any> = { success: true }

        if (data.title !== undefined) {
            const t = String(data.title).trim() || existing.title
            sets.push('title=?'); vals.push(t); result.title = t
        }
        if (data.slug !== undefined) {
            const cleanSlug = sanitizeLandingSlug(data.slug)
            if (!cleanSlug) return NextResponse.json({ error: 'Valid slug is required' }, { status: 400 })
            if (cleanSlug !== existing.slug) {
                const dup = await executeQuery('SELECT id FROM landing_pages WHERE slug = ? AND id != ? LIMIT 1', [cleanSlug, params.id]).catch(() => [])
                if (Array.isArray(dup) && dup.length > 0) {
                    return NextResponse.json({ error: 'Slug already in use' }, { status: 409 })
                }
            }
            sets.push('slug=?'); vals.push(cleanSlug); result.slug = cleanSlug
        }
        if (data.isPublished !== undefined) {
            const v = data.isPublished ? 1 : 0
            sets.push('isPublished=?'); vals.push(v); result.isPublished = v
        }
        if (data.showHeader !== undefined) {
            const v = data.showHeader ? 1 : 0
            sets.push('showHeader=?'); vals.push(v); result.showHeader = v
        }
        if (data.showFooter !== undefined) {
            const v = data.showFooter ? 1 : 0
            sets.push('showFooter=?'); vals.push(v); result.showFooter = v
        }
        if (data.productIds !== undefined) {
            const v = typeof data.productIds === 'string' ? data.productIds : JSON.stringify(data.productIds || [])
            sets.push('productIds=?'); vals.push(v); result.productIds = v
        }
        if (data.sections !== undefined) {
            const v = typeof data.sections === 'string' ? data.sections : JSON.stringify(data.sections)
            sets.push('sections=?'); vals.push(v)
        }

        if (sets.length > 0) {
            sets.push('updatedAt=?'); vals.push(now, params.id)
            await executeQuery(`UPDATE landing_pages SET ${sets.join(', ')} WHERE id=?`, vals)
        }

        return NextResponse.json(result)
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        if (!(await isAdminSession())) {
            return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 })
        }
        await ensureLandingPagesTable()
        await executeQuery('DELETE FROM landing_pages WHERE id=?', [params.id])
        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
