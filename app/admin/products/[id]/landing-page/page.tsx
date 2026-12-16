"use client"

export const runtime = 'edge'

import { useState, useEffect } from "react"
import { LandingPageBuilder } from "@/components/landing-page-builder"
import { toast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"
import { parseLandingContent } from "@/lib/landing-pages-db"

export default function LandingPageEditorPage({ params }: { params: { id: string } }) {
    const [htmlContent, setHtmlContent] = useState("")
    const [product, setProduct] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [showHeader, setShowHeader] = useState(true)
    const [showFooter, setShowFooter] = useState(true)

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetch(`/api/products/${params.id}`, { cache: 'no-store' })
                if (!res.ok) throw new Error("Product not found")
                const p = await res.json()
                setProduct(p)
                setShowHeader(p.lpShowHeader !== false)
                setShowFooter(p.lpShowFooter !== false)

                const parsed = parseLandingContent(p.pageCode)
                if (parsed.htmlContent !== null) {
                    setHtmlContent(parsed.htmlContent)
                } else if (parsed.sections.length > 0) {
                    setHtmlContent("<!-- Legacy Builder Content. Generate new HTML via AI to upgrade. -->")
                } else {
                    setHtmlContent("")
                }
            } catch (err: any) {
                toast({ title: "Failed to load product", description: err.message, variant: "destructive" })
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [params.id])

    const handleSave = async (currentHtmlContent: string) => {
        setSaving(true)
        try {
            const res = await fetch(`/api/products/${params.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...product,
                    pageCode: JSON.stringify({ format: "html", html: currentHtmlContent }),
                    pageType: "landing",
                    lpShowHeader: showHeader,
                    lpShowFooter: showFooter,
                }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Save failed")
            toast({ title: "✅ Landing page saved!" })
        } catch (err: any) {
            toast({ title: "Save failed", description: err.message, variant: "destructive" })
        } finally {
            setSaving(false)
        }
    }

    const handleToggleHeader = async (val: boolean) => {
        setShowHeader(val)
        try {
            const res = await fetch(`/api/products/${params.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ lpShowHeader: val }),
            })
            if (res.ok) toast({ title: val ? "✅ Website Header ON" : "Website Header OFF" })
        } catch {}
    }

    const handleToggleFooter = async (val: boolean) => {
        setShowFooter(val)
        try {
            const res = await fetch(`/api/products/${params.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ lpShowFooter: val }),
            })
            if (res.ok) toast({ title: val ? "✅ Website Footer ON" : "Website Footer OFF" })
        } catch {}
    }

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
    )

    const productSlug = product?.slug || params.id

    return (
        <div className="h-screen w-full bg-slate-100 overflow-hidden">
            <LandingPageBuilder
                htmlContent={htmlContent}
                onChange={setHtmlContent}
                productTitle={product?.title}
                productPrice={product?.price}
                productDescription={product?.description}
                productImage={product?.imageUrl || (Array.isArray(product?.images) ? product.images[0] : null)}
                onSave={handleSave}
                saving={saving}
                exitLink={`/admin/products/${params.id}/edit`}
                previewLink={`/products/${productSlug}`}
                showHeader={showHeader}
                onToggleHeader={handleToggleHeader}
                showFooter={showFooter}
                onToggleFooter={handleToggleFooter}
            />
        </div>
    )
}
