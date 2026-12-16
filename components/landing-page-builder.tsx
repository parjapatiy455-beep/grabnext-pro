"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import {
    Loader2, Sparkles, Wand2, ArrowLeft,
    Monitor, Tablet, Smartphone, PanelLeftClose, PanelLeftOpen,
    Code2, Play, PanelTop, PanelBottom, Globe, GlobeLock, Copy, Link2
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

function buildPreviewSrcDoc(rawHtml: string, product?: any): string {
    if (!rawHtml) return ""
    let processed = rawHtml
    if (product && product.title) {
        const priceNum = Number(product.price) || 0
        const fmt = (p: number) =>
            new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(p)
        const priceStr = fmt(priceNum)
        const origStr = fmt(Number(product.originalPrice) || priceNum * 2)
        processed = processed
            .replace(/\{\{price\}\}/g, priceStr)
            .replace(/\{price\}/g, priceStr)
            .replace(/\{\{originalPrice\}\}/g, origStr)
            .replace(/\{originalPrice\}/g, origStr)
            .replace(/\{\{title\}\}/g, String(product.title))
            .replace(/\{title\}/g, String(product.title))
    }

    const hasTailwind = /tailwindcss\.com/i.test(processed)
    const tailwindTag = hasTailwind ? "" : '<script src="https://cdn.tailwindcss.com"></script>'

    if (/<html[\s>]/i.test(processed) || /<!DOCTYPE/i.test(processed)) {
        if (!hasTailwind && /<\/head>/i.test(processed)) {
            return processed.replace(/<\/head>/i, `${tailwindTag}</head>`)
        }
        return processed
    }

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${tailwindTag}
<style>body{margin:0;font-family:system-ui,-apple-system,sans-serif;}</style>
</head>
<body>${processed}</body>
</html>`
}

export function LandingPageBuilder({
    htmlContent,
    onChange,
    productTitle,
    productPrice,
    productDescription,
    productImage,
    onSave,
    saving,
    exitLink,
    previewLink,
    isPublished,
    onTogglePublish,
    togglingPublish,
    pageTitle,
    pageSlug,
    onTitleChange,
    onSlugChange,
    storeProducts,
    selectedProductId,
    onSelectProductId,
    showHeader,
    onToggleHeader,
    showFooter,
    onToggleFooter,
}: any) {
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')

    // AI state
    const [aiModalOpen, setAiModalOpen] = useState(false)
    const [aiPrompt, setAiPrompt] = useState("")
    const [aiLoading, setAiLoading] = useState(false)
    const [localSelectedProductId, setLocalSelectedProductId] = useState<string>(selectedProductId || "")

    useEffect(() => {
        if (selectedProductId !== undefined) {
            setLocalSelectedProductId(selectedProductId || "")
        }
    }, [selectedProductId])

    const activeProductId = selectedProductId !== undefined ? selectedProductId : localSelectedProductId
    const selectedProduct = useMemo(() => {
        if (!Array.isArray(storeProducts) || !activeProductId) return null
        return storeProducts.find((p: any) => p.id === activeProductId) || null
    }, [storeProducts, activeProductId])

    // Code Editor State
    const [localHtml, setLocalHtml] = useState(htmlContent || "")
    useEffect(() => {
        setLocalHtml(htmlContent || "")
    }, [htmlContent])

    const currentProduct = selectedProduct || {
        title: productTitle || pageTitle || "Product Name",
        price: productPrice || 99,
        description: productDescription || "",
        imageUrl: productImage || ""
    }

    const previewSrcDoc = useMemo(
        () => buildPreviewSrcDoc(localHtml, currentProduct),
        [localHtml, currentProduct]
    )

    const handleAIGenerate = async (mode: 'full' | 'edit') => {
        if (!aiPrompt.trim() && !currentProduct.title) return toast({ title: "Enter a prompt or product name first", variant: "destructive" })
        setAiLoading(true)
        try {
            const res = await fetch("/api/ai/generate-landing-page", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    mode,
                    prompt: aiPrompt,
                    productTitle: currentProduct.title,
                    productPrice: currentProduct.price,
                    productDescription: currentProduct.description,
                    productImage: currentProduct.imageUrl || (currentProduct.images && currentProduct.images[0]) || "",
                    htmlContent: localHtml
                })
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "AI generation failed")

            setLocalHtml(data.html || "")
            onChange(data.html || "")
            setAiModalOpen(false)
            setAiPrompt("")
            toast({ title: "✅ Landing page HTML generated by AI!" })
        } catch (err: any) {
            toast({ title: "AI Error", description: err.message, variant: "destructive" })
        } finally {
            setAiLoading(false)
        }
    }

    const handleCopyLiveLink = () => {
        if (!previewLink) return
        const fullUrl = previewLink.startsWith("http") ? previewLink : `${window.location.origin}${previewLink}`
        navigator.clipboard.writeText(fullUrl)
        toast({ title: "🔗 Live link copied!" })
    }

    const canvasMaxWidth = previewMode === 'desktop' ? 'max-w-none' : previewMode === 'tablet' ? 'max-w-[768px]' : 'max-w-[375px]'
    const headerEnabled = showHeader !== false
    const footerEnabled = showFooter !== false

    return (
        <div className="flex flex-col h-screen w-full overflow-hidden bg-slate-100 relative">
            {/* ─── BUILDER TOP BAR ─── */}
            <div className="min-h-[58px] bg-white border-b border-gray-200 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 z-30 shrink-0 shadow-sm w-full">
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                    {exitLink && (
                        <Button variant="ghost" size="sm" asChild className="h-8 -ml-1 text-gray-500 hover:text-gray-900 font-semibold px-2">
                            <a href={exitLink}><ArrowLeft className="h-4 w-4 mr-1" /> Exit</a>
                        </Button>
                    )}
                    <Button onClick={() => setSidebarOpen(!sidebarOpen)} variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors" title={sidebarOpen ? "Hide HTML Editor" : "Show HTML Editor"}>
                        {sidebarOpen ? <PanelLeftClose className="h-4.5 w-4.5" /> : <PanelLeftOpen className="h-4.5 w-4.5" />}
                    </Button>

                    {onTitleChange && (
                        <div className="flex items-center gap-2">
                            <div className="h-5 w-px bg-gray-200 hidden md:block" />
                            <div className="flex flex-col">
                                <Input value={pageTitle || ''} onChange={e => onTitleChange(e.target.value)}
                                    className="h-7 border-transparent hover:border-gray-200 focus:border-indigo-500 text-sm font-bold w-[170px] sm:w-[200px] shadow-none px-2"
                                    placeholder="Landing Page Title" />
                                {isPublished !== undefined && (
                                    <span className={`text-[10px] font-bold px-2 uppercase tracking-wider ${isPublished ? 'text-green-600' : 'text-gray-400'}`}>
                                        {isPublished ? 'Live Published' : 'Draft'}
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="h-5 w-px bg-gray-200 hidden md:block" />
                    <div className="hidden md:flex bg-slate-100 p-1 rounded-lg border border-gray-200">
                        <button type="button" onClick={() => setPreviewMode('desktop')} className={`p-1.5 rounded-md transition-all ${previewMode === 'desktop' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`} title="Desktop"><Monitor className="h-4 w-4" /></button>
                        <button type="button" onClick={() => setPreviewMode('tablet')} className={`p-1.5 rounded-md transition-all ${previewMode === 'tablet' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`} title="Tablet"><Tablet className="h-4 w-4" /></button>
                        <button type="button" onClick={() => setPreviewMode('mobile')} className={`p-1.5 rounded-md transition-all ${previewMode === 'mobile' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`} title="Mobile"><Smartphone className="h-4 w-4" /></button>
                    </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    <Button size="sm" onClick={() => setAiModalOpen(true)} className="h-8 bg-black text-white hover:bg-gray-800 font-semibold text-xs border-0 px-3 shadow-sm">
                        <Sparkles className="h-3.5 w-3.5 mr-1.5 text-yellow-400" /> AI Generator
                    </Button>

                    {onTogglePublish && (
                        <Button
                            size="sm"
                            variant={isPublished ? "outline" : "default"}
                            onClick={() => onTogglePublish(!isPublished)}
                            disabled={togglingPublish}
                            className={`h-8 text-xs font-bold ${isPublished ? 'border-gray-200 text-gray-700' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}`}
                        >
                            {togglingPublish ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                            ) : isPublished ? (
                                <><GlobeLock className="h-3.5 w-3.5 mr-1" /> Unpublish</>
                            ) : (
                                <><Globe className="h-3.5 w-3.5 mr-1" /> Publish</>
                            )}
                        </Button>
                    )}

                    {previewLink && (
                        <>
                            <Button variant="outline" size="sm" onClick={handleCopyLiveLink} className="h-8 text-xs font-semibold hidden sm:flex" title="Copy Live URL">
                                <Copy className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="outline" size="sm" asChild className="h-8 text-xs font-semibold">
                                <a href={previewLink} target="_blank" rel="noopener noreferrer"><Play className="h-3.5 w-3.5 mr-1" /> Live View</a>
                            </Button>
                        </>
                    )}

                    {onSave && (
                        <Button size="sm" onClick={() => { onChange(localHtml); onSave(localHtml); }} disabled={saving} className="h-8 bg-gradient-to-r from-violet-500 to-indigo-600 text-white font-bold text-xs px-4 sm:px-5 shadow-md hover:shadow-lg transition-all">
                            {saving ? <><Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> Saving...</> : 'Save Page'}
                        </Button>
                    )}
                </div>
            </div>

            {/* ─── PAGE SETTINGS & HEADER/FOOTER CONTROL STRIP ─── */}
            {(onToggleHeader || onToggleFooter || onSlugChange || (storeProducts && storeProducts.length > 0)) && (
                <div className="bg-slate-50 border-b border-gray-200 px-3 sm:px-4 py-2 flex flex-wrap items-center gap-3 sm:gap-5 text-xs z-20 shrink-0">
                    {onToggleHeader && (
                        <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer bg-white border border-slate-200 rounded-lg px-2.5 py-1">
                            <PanelTop className="h-3.5 w-3.5 text-indigo-600" />
                            <span>Website Header</span>
                            <Switch
                                checked={headerEnabled}
                                onCheckedChange={(checked) => onToggleHeader(checked)}
                            />
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${headerEnabled ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-800'}`}>
                                {headerEnabled ? 'ON' : 'OFF'}
                            </span>
                        </label>
                    )}

                    {onToggleFooter && (
                        <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer bg-white border border-slate-200 rounded-lg px-2.5 py-1">
                            <PanelBottom className="h-3.5 w-3.5 text-slate-500" />
                            <span>Website Footer</span>
                            <Switch
                                checked={footerEnabled}
                                onCheckedChange={(checked) => onToggleFooter(checked)}
                            />
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${footerEnabled ? 'bg-slate-100 text-slate-700' : 'bg-amber-100 text-amber-800'}`}>
                                {footerEnabled ? 'ON' : 'OFF'}
                            </span>
                        </label>
                    )}

                    {onSlugChange && (
                        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1">
                            <Link2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span className="text-slate-400 font-mono">/lp/</span>
                            <input
                                type="text"
                                value={pageSlug || ""}
                                onChange={(e) => onSlugChange(e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""))}
                                placeholder="page-slug"
                                className="font-mono text-xs text-slate-800 font-semibold w-[140px] sm:w-[180px] focus:outline-none"
                            />
                        </div>
                    )}

                    {storeProducts && storeProducts.length > 0 && (
                        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1">
                            <span className="text-slate-500 font-semibold">Linked Product:</span>
                            <select
                                className="text-xs border-0 bg-transparent font-semibold text-slate-800 focus:outline-none max-w-[180px] sm:max-w-[220px]"
                                value={activeProductId || ""}
                                onChange={(e) => {
                                    const val = e.target.value
                                    setLocalSelectedProductId(val)
                                    onSelectProductId?.(val)
                                }}
                            >
                                <option value="">-- Select Product for Buy Button --</option>
                                {storeProducts.map((p: any) => (
                                    <option key={p.id} value={p.id}>
                                        {p.title} (₹{p.price})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>
            )}

            <div className="flex flex-1 overflow-hidden relative">
                {/* ─── LEFT SIDEBAR (HTML Code Editor) ─── */}
                <div className={`transition-all duration-300 ease-in-out shrink-0 border-r border-gray-200 bg-white flex flex-col h-full overflow-hidden shadow-[2px_0_8px_rgba(0,0,0,0.02)] z-20 ${sidebarOpen ? 'w-full sm:w-[430px] translate-x-0' : 'w-[0px] -translate-x-full border-r-0'}`}>
                    <div className="flex-1 flex flex-col w-full h-full p-4">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                                <Code2 className="h-4 w-4 text-indigo-500" /> Source HTML
                            </h3>
                            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => onChange(localHtml)}>Update Preview</Button>
                        </div>
                        <Textarea
                            value={localHtml}
                            onChange={(e) => setLocalHtml(e.target.value)}
                            className="flex-1 font-mono text-xs resize-none bg-slate-900 text-green-400 p-4 rounded-lg shadow-inner focus-visible:ring-indigo-500 border-0 custom-scrollbar"
                            placeholder="<!-- Paste full HTML or Tailwind section HTML here... -->"
                        />
                        <div className="mt-3 bg-indigo-50 rounded-lg p-3 border border-indigo-100 text-[11px] text-indigo-900 space-y-1">
                            <div>
                                <strong>Buy Button:</strong> Add <code className="bg-white px-1 rounded">id=&quot;lp-buy-button&quot;</code> or <code className="bg-white px-1 rounded">class=&quot;lp-buy-button&quot;</code> (add <code className="bg-white px-1 rounded">data-lp-checkout=&quot;true&quot;</code> for direct checkout).
                            </div>
                            <div>
                                <strong>Dynamic Price:</strong> Use <code className="bg-white px-1 rounded">{"{{price}}"}</code>, <code className="bg-white px-1 rounded">{"{{originalPrice}}"}</code>, <code className="bg-white px-1 rounded">{"{{title}}"}</code>.
                            </div>
                        </div>
                    </div>
                </div>

                {/* ─── RIGHT CANVAS (Isolated Live Iframe Preview) ─── */}
                <div className="flex-1 bg-slate-200/70 h-full overflow-y-auto relative p-3 md:p-6 custom-scrollbar flex justify-center transition-all duration-300">
                    {!localHtml ? (
                        <div className="h-full w-full flex flex-col items-center justify-center text-gray-400 space-y-4 max-w-2xl text-center">
                            <div className="h-20 w-20 bg-white shadow-xl rounded-2xl flex items-center justify-center">
                                <Sparkles className="h-8 w-8 text-indigo-300" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-600">No HTML Content</h2>
                            <p className="text-sm">Paste HTML code on the left, or use the AI Generator to create a landing page instantly.</p>
                            <Button onClick={() => setAiModalOpen(true)} className="bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-bold mt-2 shadow-lg hover:shadow-xl hover:scale-105 transition-all">
                                ✨ Generate with AI
                            </Button>
                        </div>
                    ) : (
                        <div className={`w-full bg-white ${canvasMaxWidth} transition-all duration-300 shadow-2xl rounded-lg overflow-hidden flex flex-col min-h-full border border-slate-300`}>
                            {onToggleHeader && (
                                <div className={`px-3 py-1.5 text-[11px] font-semibold flex items-center justify-between border-b ${headerEnabled ? 'bg-indigo-50 text-indigo-800 border-indigo-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
                                    <span>
                                        {headerEnabled
                                            ? '📌 Website Header (StoreHeader) is ON — shown above this content on live URL'
                                            : '🎯 Website Header is OFF — clean distraction-free funnel mode'}
                                    </span>
                                    <button type="button" onClick={() => onToggleHeader(!headerEnabled)} className="underline font-bold cursor-pointer">
                                        Turn {headerEnabled ? 'OFF' : 'ON'}
                                    </button>
                                </div>
                            )}
                            <iframe
                                title="Landing Page Preview"
                                srcDoc={previewSrcDoc}
                                className="w-full flex-1 min-h-[75vh] border-0 bg-white"
                                sandbox="allow-scripts allow-same-origin allow-forms"
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* ─── AI MODAL ─── */}
            <Dialog open={aiModalOpen} onOpenChange={setAiModalOpen}>
                <DialogContent className="max-w-md border-0 p-0 overflow-hidden bg-white rounded-2xl">
                    <div className="px-6 py-5 bg-gradient-to-r from-violet-500 to-indigo-600 text-white">
                        <DialogTitle className="flex items-center gap-2 text-xl font-bold text-white mb-1">
                            <Wand2 className="h-6 w-6" /> AI HTML Generator
                        </DialogTitle>
                        <DialogDescription className="text-violet-100">
                            Describe the landing page you want to create or edit. The AI will write fully responsive HTML using Tailwind CSS.
                        </DialogDescription>
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="text-sm font-semibold text-gray-700 block mb-1">Instructions for AI</label>
                            <Textarea
                                value={aiPrompt}
                                onChange={(e) => setAiPrompt(e.target.value)}
                                placeholder="E.g. A sleek, dark-mode sales page for a fitness app. Include a hero section with a strong CTA, a features grid, and a pricing table..."
                                className="min-h-[120px] resize-none focus:ring-indigo-500 border-gray-200 custom-scrollbar"
                            />
                        </div>
                        <div className="flex gap-2 pt-2">
                            <Button onClick={() => handleAIGenerate('full')} disabled={aiLoading} className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold shadow-md">
                                {aiLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                                Generate New Page
                            </Button>
                            {localHtml && (
                                <Button onClick={() => handleAIGenerate('edit')} disabled={aiLoading} variant="outline" className="flex-1 font-bold border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                                    {aiLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Code2 className="h-4 w-4 mr-2" />}
                                    Edit Current HTML
                                </Button>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
