"use client"

import { useEffect, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import { useCart } from "@/contexts/cart-context"
import { trackAddToCart } from "@/lib/pixel"
import { toast } from "@/hooks/use-toast"

interface LandingHtmlRendererProps {
  html: string
  product?: any
  className?: string
}

export function interpolateLandingText(value: string, product?: any): string {
  if (!value || !product || product.id === "lp-dummy") return value
  const priceNum = Number(product.price) || 0
  const fmt = (p: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(p)
  const priceStr = fmt(priceNum)
  const origPriceVal = Number(product.originalPrice) || priceNum * 2
  const origPriceStr = fmt(origPriceVal)
  const titleStr = String(product.title || "")

  return value
    .replace(/\{\{price\}\}/g, priceStr)
    .replace(/\{price\}/g, priceStr)
    .replace(/\{\{originalPrice\}\}/g, origPriceStr)
    .replace(/\{originalPrice\}/g, origPriceStr)
    .replace(/\{\{title\}\}/g, titleStr)
    .replace(/\{title\}/g, titleStr)
}

function extractHtmlParts(rawHtml: string): {
  headStylesAndLinks: string
  bodyMarkup: string
  scripts: Array<{ src?: string; inline?: string; type?: string }>
} {
  let headParts: string[] = []
  let working = rawHtml || ""

  const headMatch = working.match(/<head[^>]*>([\s\S]*?)<\/head>/i)
  if (headMatch) {
    const headInner = headMatch[1]
    const styleMatches = headInner.match(/<style[^>]*>[\s\S]*?<\/style>/gi) || []
    const linkMatches = headInner.match(/<link[^>]*rel=["']stylesheet["'][^>]*>/gi) || []
    const headScripts = headInner.match(/<script[^>]*>[\s\S]*?<\/script>/gi) || []
    headParts = [...linkMatches, ...styleMatches, ...headScripts]
  }

  const bodyTagMatch = working.match(/<body([^>]*)>([\s\S]*?)<\/body>/i)
  if (bodyTagMatch) {
    const bodyAttrs = bodyTagMatch[1] || ""
    const bodyClassMatch = bodyAttrs.match(/\bclass\s*=\s*["']([^"']*)["']/i)
    const bodyStyleMatch = bodyAttrs.match(/\bstyle\s*=\s*["']([^"']*)["']/i)
    const inner = bodyTagMatch[2]
    if (bodyClassMatch || bodyStyleMatch) {
      const cls = bodyClassMatch ? ` class="${bodyClassMatch[1]}"` : ""
      const sty = bodyStyleMatch ? ` style="${bodyStyleMatch[1]}"` : ""
      working = `<div${cls}${sty}>${inner}</div>`
    } else {
      working = inner
    }
  } else {
    working = working
      .replace(/<!DOCTYPE[^>]*>/gi, "")
      .replace(/<\/?html[^>]*>/gi, "")
      .replace(/<head[^>]*>[\s\S]*?<\/head>/gi, "")
      .replace(/<\/?body[^>]*>/gi, "")
  }

  const combined = [...headParts, working].join("\n")
  const scripts: Array<{ src?: string; inline?: string; type?: string }> = []

  const cleanMarkup = combined.replace(
    /<script([^>]*)>([\s\S]*?)<\/script>/gi,
    (_full, attrs: string, inner: string) => {
      const srcMatch = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i)
      const typeMatch = attrs.match(/\btype\s*=\s*["']([^"']+)["']/i)
      const scriptType = typeMatch ? typeMatch[1] : undefined
      if (srcMatch && srcMatch[1]) {
        scripts.push({ src: srcMatch[1], type: scriptType })
      } else if (inner && inner.trim()) {
        scripts.push({ inline: inner, type: scriptType })
      }
      return ""
    }
  )

  return {
    headStylesAndLinks: "",
    bodyMarkup: cleanMarkup,
    scripts,
  }
}

export function LandingHtmlRenderer({ html, product, className = "" }: LandingHtmlRendererProps) {
  const router = useRouter()
  const { addToCart, replaceCart, setDrawerOpen } = useCart()
  const containerRef = useRef<HTMLDivElement>(null)

  const interpolated = useMemo(() => interpolateLandingText(html, product), [html, product])
  const parsed = useMemo(() => extractHtmlParts(interpolated), [interpolated])

  // Render HTML markup and execute embedded/external scripts cleanly
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    container.innerHTML = parsed.bodyMarkup

    const appendedScripts: HTMLScriptElement[] = []
    let cancelled = false

    const runScripts = async () => {
      for (const s of parsed.scripts) {
        if (cancelled) break
        if (s.src) {
          // Avoid re-loading Tailwind CDN or identical external scripts already loaded on document
          const existing = document.querySelector(`script[src="${s.src}"]`)
          if (existing) continue

          await new Promise<void>((resolve) => {
            const el = document.createElement("script")
            el.src = s.src!
            if (s.type) el.type = s.type
            el.async = false
            el.onload = () => resolve()
            el.onerror = () => resolve()
            container.appendChild(el)
            appendedScripts.push(el)
          })
        } else if (s.inline) {
          const el = document.createElement("script")
          if (s.type) el.type = s.type
          el.textContent = s.inline
          container.appendChild(el)
          appendedScripts.push(el)
        }
      }
    }

    runScripts()

    return () => {
      cancelled = true
      appendedScripts.forEach((el) => el.remove())
    }
  }, [parsed])

  // Unified Buy CTA click handler (#lp-buy-button, .lp-buy-button, [data-lp-buy])
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleBuyClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return
      const buyEl = target.closest("#lp-buy-button, .lp-buy-button, [data-lp-buy]") as HTMLElement | null
      if (!buyEl) return

      e.preventDefault()

      if (!product || !product.id || product.id === "lp-dummy") {
        toast({
          title: "No product linked",
          description: "Please link a store product to this landing page in Admin.",
          variant: "destructive",
        })
        return
      }

      const cleanPrice = Number(product.price) || 0
      try {
        trackAddToCart(
          {
            content_name: product.title || "Landing Page Offer",
            content_ids: [product.id],
            contents: [{ id: product.id, quantity: 1, item_price: cleanPrice }],
            value: cleanPrice,
            currency: "INR",
          },
          undefined,
          product.metaPixelId || null
        )
      } catch {}

      fetch("/api/lp/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          productSlug: product.slug || "",
          event: "click",
        }),
      }).catch(() => {})

      const directCheckout =
        buyEl.getAttribute("data-lp-checkout") === "true" ||
        buyEl.getAttribute("data-direct-checkout") === "true"

      if (directCheckout) {
        replaceCart(product, 1, false)
        router.push("/checkout")
      } else {
        addToCart(product, 1, true)
        setDrawerOpen(true)
      }
    }

    container.addEventListener("click", handleBuyClick)
    return () => container.removeEventListener("click", handleBuyClick)
  }, [product, addToCart, replaceCart, setDrawerOpen, router])

  return <div ref={containerRef} className={`w-full lp-preview-container ${className}`} />
}
