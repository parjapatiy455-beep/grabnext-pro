"use client"

export const runtime = 'edge'

import { useState, useEffect } from "react"
import { LandingPageBuilder } from "@/components/landing-page-builder"
import { toast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"
import { parseLandingContent } from "@/lib/landing-pages-db"

export default function LandingPageEditorPage({ params }: { params: { id: string } }) {
    const [htmlContent, setHtmlContent] = useState("")
    const [page, setPage] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [togglingPublish, setTogglingPublish] = useState(false)
    const [products, setProducts] = useState<any[]>([])
    const [selectedProductId, setSelectedProductId] = useState<string>("")

    useEffect(() => {
        const load = async () => {
            try {
                const [pageRes, productsRes] = await Promise.all([
                    fetch(`/api/landing-pages/${params.id}`, { cache: 'no-store' }),
                    fetch('/api/products?limit=100&active=1'),
                ])
                if (!pageRes.ok) throw new Error('Page not found')
                const pageData = await pageRes.json()
                setPage({
                    ...pageData,
                    showHeader: pageData.showHeader === undefined || pageData.showHeader === null ? 1 : Number(pageData.showHeader),
                    showFooter: pageData.showFooter === undefined || pageData.showFooter === null ? 1 : Number(pageData.showFooter),
                })

                const parsed = parseLandingContent(pageData.sections)
                if (parsed.htmlContent !== null) {
                    setHtmlContent(parsed.htmlContent)
                } else if (parsed.sections.length > 0) {
                    setHtmlContent("<!-- Legacy Builder Content. Generate new HTML via AI to upgrade. -->")
                } else {
                    setHtmlContent("")
                }

                try {
                    const pIds = typeof pageData.productIds === 'string' ? JSON.parse(pageData.productIds) : pageData.productIds
                    if (Array.isArray(pIds) && pIds.length > 0) {
                        setSelectedProductId(String(pIds[0]))
                    }
                } catch {}

                if (productsRes.ok) {
                    const pData = await productsRes.json()
                    setProducts(Array.isArray(pData) ? pData : pData.products || [])
                }
            } catch (e: any) {
                toast({ title: "Failed to load page", description: e.message, variant: "destructive" })
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [params.id])

    const handleSave = async (currentHtmlContent: string) => {
        if (!page) return
        setSaving(true)
        try {
            const productIds = selectedProductId ? JSON.stringify([selectedProductId]) : '[]'
            const res = await fetch(`/api/landing-pages/${params.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: page.title,
                    slug: page.slug,
                    sections: JSON.stringify({ format: "html", html: currentHtmlContent }),
                    productIds,
                    isPublished: page.isPublished,
                    showHeader: page.showHeader ? 1 : 0,
                    showFooter: page.showFooter ? 1 : 0,
                }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Save failed')
            if (data.slug) {
                setPage((prev: any) => ({ ...prev, slug: data.slug, productIds }))
            }
            toast({ title: "✅ Page saved!" })
        } catch (e: any) {
            toast({ title: "Save failed", description: e.message, variant: "destructive" })
        } finally {
            setSaving(false)
        }
    }

    const handleTogglePublish = async (nextState: boolean) => {
        if (!page) return
        setTogglingPublish(true)
        const nextVal = nextState ? 1 : 0
        try {
            const res = await fetch(`/api/landing-pages/${params.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isPublished: nextVal }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Publish toggle failed')
            setPage((prev: any) => ({ ...prev, isPublished: nextVal }))
            toast({ title: nextVal ? "✅ Landing Page Published Live!" : "Moved back to Draft" })
        } catch (e: any) {
            toast({ title: "Failed", description: e.message, variant: "destructive" })
        } finally {
            setTogglingPublish(false)
        }
    }

    const handleToggleHeader = async (val: boolean) => {
        const nextVal = val ? 1 : 0
        setPage((prev: any) => ({ ...prev, showHeader: nextVal }))
        try {
            const res = await fetch(`/api/landing-pages/${params.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ showHeader: nextVal }),
            })
            if (res.ok) {
                toast({ title: nextVal ? "✅ Website Header ON" : "Website Header OFF" })
            }
        } catch {}
    }

    const handleToggleFooter = async (val: boolean) => {
        const nextVal = val ? 1 : 0
        setPage((prev: any) => ({ ...prev, showFooter: nextVal }))
        try {
            const res = await fetch(`/api/landing-pages/${params.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ showFooter: nextVal }),
            })
            if (res.ok) {
                toast({ title: nextVal ? "✅ Website Footer ON" : "Website Footer OFF" })
            }
        } catch {}
    }

    if (loading) return (
        <div className="flex items-center justify-center h-screen bg-slate-100">
            <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-violet-500" />
                <p className="text-sm text-gray-500">Loading builder...</p>
            </div>
        </div>
    )

    return (
        <div className="h-screen w-full bg-slate-100 overflow-hidden">
            <LandingPageBuilder
                htmlContent={htmlContent}
                onChange={setHtmlContent}
                productTitle={page?.title}
                productPrice={null}
                productDescription={null}
                onSave={handleSave}
                saving={saving}
                exitLink="/admin/landing-pages"
                previewLink={page?.slug ? `/lp/${page.slug}` : undefined}
                isPublished={!!page?.isPublished}
                onTogglePublish={handleTogglePublish}
                togglingPublish={togglingPublish}
                pageTitle={page?.title}
                pageSlug={page?.slug}
                onTitleChange={(newTitle: string) => setPage((prev: any) => ({ ...prev, title: newTitle }))}
                onSlugChange={(newSlug: string) => setPage((prev: any) => ({ ...prev, slug: newSlug }))}
                storeProducts={products}
                selectedProductId={selectedProductId}
                onSelectProductId={setSelectedProductId}
                showHeader={Boolean(page?.showHeader ?? 1)}
                onToggleHeader={handleToggleHeader}
                showFooter={Boolean(page?.showFooter ?? 1)}
                onToggleFooter={handleToggleFooter}
            />
        </div>
    )
}
