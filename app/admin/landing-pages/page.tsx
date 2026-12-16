"use client"

export const runtime = 'edge'

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import {
    FileText, Plus, Loader2, Edit2, Trash2, Globe, GlobeLock,
    Copy, Clock, Sparkles, ExternalLink, PanelTop, PanelBottom
} from "lucide-react"

interface LandingPage {
    id: string
    title: string
    slug: string
    isPublished: number
    showHeader?: number
    showFooter?: number
    productIds: string
    createdAt: number
    updatedAt: number
}

export default function LandingPagesPage() {
    const [pages, setPages] = useState<LandingPage[]>([])
    const [loading, setLoading] = useState(true)
    const [creating, setCreating] = useState(false)
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [togglingId, setTogglingId] = useState<string | null>(null)
    const [togglingHeaderId, setTogglingHeaderId] = useState<string | null>(null)
    const [togglingFooterId, setTogglingFooterId] = useState<string | null>(null)
    const router = useRouter()

    const load = async () => {
        try {
            const res = await fetch('/api/landing-pages', { cache: 'no-store' })
            const data = await res.json()
            setPages(Array.isArray(data) ? data : [])
        } catch {
            toast({ title: "Failed to load pages", variant: "destructive" })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { load() }, [])

    const handleCreate = async () => {
        setCreating(true)
        try {
            const res = await fetch('/api/landing-pages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: 'New Landing Page', sections: '[]', showHeader: 1, showFooter: 1 }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Create failed')
            router.push(`/admin/landing-pages/${data.id}`)
        } catch (e: any) {
            toast({ title: "Failed to create", description: e.message, variant: "destructive" })
            setCreating(false)
        }
    }

    const handleDelete = async (id: string, title: string) => {
        if (!confirm(`Delete "${title}"? This cannot be undone.`)) return
        setDeletingId(id)
        try {
            const res = await fetch(`/api/landing-pages/${id}`, { method: 'DELETE' })
            if (!res.ok) throw new Error('Delete failed')
            setPages(prev => prev.filter(p => p.id !== id))
            toast({ title: "Page deleted" })
        } catch {
            toast({ title: "Delete failed", variant: "destructive" })
        } finally {
            setDeletingId(null)
        }
    }

    const handleTogglePublish = async (page: LandingPage) => {
        setTogglingId(page.id)
        const newStatus = page.isPublished ? 0 : 1
        try {
            const res = await fetch(`/api/landing-pages/${page.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isPublished: newStatus }),
            })
            if (!res.ok) throw new Error()
            setPages(prev => prev.map(p => p.id === page.id ? { ...p, isPublished: newStatus } : p))
            toast({ title: newStatus ? "✅ Page Published! It's now live." : "Page unpublished" })
        } catch {
            toast({ title: "Failed to update", variant: "destructive" })
        } finally {
            setTogglingId(null)
        }
    }

    const handleToggleHeader = async (page: LandingPage, checked: boolean) => {
        setTogglingHeaderId(page.id)
        const val = checked ? 1 : 0
        try {
            const res = await fetch(`/api/landing-pages/${page.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ showHeader: val }),
            })
            if (!res.ok) throw new Error()
            setPages(prev => prev.map(p => p.id === page.id ? { ...p, showHeader: val } : p))
            toast({ title: val ? "✅ Website Header ON" : "Website Header OFF (Clean Funnel Mode)" })
        } catch {
            toast({ title: "Failed to update header setting", variant: "destructive" })
        } finally {
            setTogglingHeaderId(null)
        }
    }

    const handleToggleFooter = async (page: LandingPage, checked: boolean) => {
        setTogglingFooterId(page.id)
        const val = checked ? 1 : 0
        try {
            const res = await fetch(`/api/landing-pages/${page.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ showFooter: val }),
            })
            if (!res.ok) throw new Error()
            setPages(prev => prev.map(p => p.id === page.id ? { ...p, showFooter: val } : p))
            toast({ title: val ? "✅ Website Footer ON" : "Website Footer OFF" })
        } catch {
            toast({ title: "Failed to update footer setting", variant: "destructive" })
        } finally {
            setTogglingFooterId(null)
        }
    }

    const copyLink = (slug: string) => {
        const url = `${window.location.origin}/lp/${slug}`
        navigator.clipboard.writeText(url)
        toast({ title: "🔗 Link copied!" })
    }

    const formatDate = (ts: number) => {
        if (!ts) return '—'
        return new Date(ts).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    }

    const getLinkedCount = (productIds: string) => {
        try {
            const arr = JSON.parse(productIds || '[]')
            return Array.isArray(arr) ? arr.length : 0
        } catch {
            return 0
        }
    }

    return (
        <div className="p-4 sm:p-8">
            <div className="max-w-5xl mx-auto">

                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-3">
                                <FileText className="h-7 w-7 sm:h-8 sm:w-8 text-violet-600" />
                                Landing Pages
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">Create sales funnel pages, link products, and toggle website header ON/OFF anytime.</p>
                        </div>
                        <Button onClick={handleCreate} disabled={creating}
                            className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 text-white font-bold shadow-lg shadow-violet-200 h-11 px-6">
                            {creating ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Creating...</> : <><Plus className="h-4 w-4 mr-2" />New Landing Page</>}
                        </Button>
                    </div>

                    {/* Content */}
                    {loading ? (
                        <div className="flex items-center justify-center py-24">
                            <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
                        </div>
                    ) : pages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-24 text-center">
                            <div className="h-20 w-20 bg-violet-50 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                                <Sparkles className="h-10 w-10 text-violet-400" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-700 mb-2">No landing pages yet</h2>
                            <p className="text-gray-400 mb-6 max-w-sm">Create your first AI-powered landing page in seconds. No coding needed.</p>
                            <Button onClick={handleCreate} disabled={creating}
                                className="bg-gradient-to-r from-violet-500 to-indigo-600 text-white font-bold px-8">
                                {creating ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Creating...</> : <>✨ Create First Page</>}
                            </Button>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {pages.map(page => {
                                const headerOn = page.showHeader === undefined || page.showHeader === null ? true : Boolean(Number(page.showHeader))
                                const footerOn = page.showFooter === undefined || page.showFooter === null ? true : Boolean(Number(page.showFooter))
                                const linkedCount = getLinkedCount(page.productIds)

                                return (
                                    <div key={page.id}
                                        className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-4">

                                        <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
                                            {/* Status indicator */}
                                            <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${page.isPublished ? 'bg-green-50' : 'bg-gray-100'}`}>
                                                {page.isPublished
                                                    ? <Globe className="h-6 w-6 text-green-600" />
                                                    : <GlobeLock className="h-6 w-6 text-gray-400" />
                                                }
                                            </div>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h2 className="font-bold text-gray-900 text-base truncate">{page.title}</h2>
                                                    {page.isPublished ? (
                                                        <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">LIVE</span>
                                                    ) : (
                                                        <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">DRAFT</span>
                                                    )}
                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${headerOn ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-700'}`}>
                                                        {headerOn ? 'Header: ON' : 'Header: OFF'}
                                                    </span>
                                                    {linkedCount === 0 && (
                                                        <span className="text-[10px] font-semibold bg-rose-50 text-rose-600 px-2 py-0.5 rounded-full">
                                                            No product linked
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-3 mt-1 flex-wrap">
                                                    <span className="text-xs text-gray-400 font-mono">/lp/{page.slug}</span>
                                                    {page.isPublished ? (
                                                        <a href={`/lp/${page.slug}`} target="_blank" rel="noopener noreferrer"
                                                            className="text-xs text-violet-600 hover:text-violet-800 font-medium flex items-center gap-1">
                                                            <ExternalLink className="h-3 w-3" /> View Live
                                                        </a>
                                                    ) : null}
                                                </div>
                                                <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-400 flex-wrap">
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="h-3 w-3" />
                                                        Updated {formatDate(page.updatedAt)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Header / Footer Quick Controls + Actions */}
                                        <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                                            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-1.5">
                                                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                                                    <PanelTop className="h-3.5 w-3.5 text-indigo-500" />
                                                    <span>Header</span>
                                                    <Switch
                                                        checked={headerOn}
                                                        disabled={togglingHeaderId === page.id}
                                                        onCheckedChange={(checked) => handleToggleHeader(page, checked)}
                                                    />
                                                </label>
                                                <div className="h-4 w-px bg-slate-200" />
                                                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                                                    <PanelBottom className="h-3.5 w-3.5 text-slate-500" />
                                                    <span>Footer</span>
                                                    <Switch
                                                        checked={footerOn}
                                                        disabled={togglingFooterId === page.id}
                                                        onCheckedChange={(checked) => handleToggleFooter(page, checked)}
                                                    />
                                                </label>
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0 flex-wrap">
                                                {page.isPublished ? (
                                                    <Button variant="outline" size="sm" onClick={() => copyLink(page.slug)}
                                                        className="h-8 text-xs border-gray-200">
                                                        <Copy className="h-3.5 w-3.5 mr-1.5" /> Copy Link
                                                    </Button>
                                                ) : null}
                                                <Button variant="outline" size="sm" onClick={() => router.push(`/admin/landing-pages/${page.id}`)}
                                                    className="h-8 text-xs border-gray-200">
                                                    <Edit2 className="h-3.5 w-3.5 mr-1.5" /> Edit
                                                </Button>
                                                <Button size="sm" onClick={() => handleTogglePublish(page)}
                                                    disabled={togglingId === page.id}
                                                    className={`h-8 text-xs font-bold ${page.isPublished
                                                        ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
                                                        : 'bg-green-600 hover:bg-green-700 text-white shadow-sm shadow-green-200'
                                                    }`}>
                                                    {togglingId === page.id
                                                        ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                        : page.isPublished ? <><GlobeLock className="h-3.5 w-3.5 mr-1.5" />Unpublish</> : <><Globe className="h-3.5 w-3.5 mr-1.5" />Publish</>
                                                    }
                                                </Button>
                                                <Button variant="ghost" size="sm" onClick={() => handleDelete(page.id, page.title)}
                                                    disabled={deletingId === page.id}
                                                    className="h-8 w-8 p-0 text-red-400 hover:text-red-600 hover:bg-red-50">
                                                    {deletingId === page.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
        </div>
    )
}
