/**
 * lib/pixel.ts
 * Centralized Meta (Facebook) Pixel, CAPI & Google Analytics (GA4) helper.
 */

import { gaViewItem, gaAddToCart, gaBeginCheckout, gaPurchase } from "@/lib/gtag"
import {
  buildBrowserAdvancedMatching,
  getAdvancedMatchingSignature,
  isValidMetaPixelId,
  normalizeMetaCurrency,
  readBrowserMatchingCache,
  saveBrowserMatchingCache,
} from "@/lib/meta-matching"

const envPixelList = (process.env.NEXT_PUBLIC_FB_PIXEL_IDS || process.env.NEXT_PUBLIC_FB_PIXEL_ID || "")
  .split(",")
  .map(id => id.trim())
  .filter(Boolean)

export const ALL_FB_PIXEL_IDS = Array.from(new Set(envPixelList))

// Optional env fallback only (no hardcoded pixel IDs; Admin Panel Primary Pixel is authoritative)
export const FB_PIXEL_ID = ALL_FB_PIXEL_IDS[0] || ""

// Set of initialized pixel IDs and their latest Advanced Matching signature in window
const initializedInWindow = new Set<string>()
let runtimePrimaryPixelId: string | null = null
let primaryPixelPromise: Promise<string> | null = null
let runtimeUserData: UserData | undefined = undefined

function getWindowInitSigs(): Record<string, string> {
  if (typeof window === "undefined") return {}
  const w = window as any
  if (!w.__GRABNEXT_FB_INIT_SIGS__) {
    w.__GRABNEXT_FB_INIT_SIGS__ = {}
  }
  return w.__GRABNEXT_FB_INIT_SIGS__
}

export function setPixelUserData(userData?: UserData | null): void {
  if (!userData) {
    runtimeUserData = undefined
    saveBrowserMatchingCache(null)
    return
  }
  const merged: UserData = {
    ...(runtimeUserData || {}),
    ...(userData.email ? { email: userData.email } : {}),
    ...(userData.phone ? { phone: userData.phone } : {}),
    ...(userData.firstName ? { firstName: userData.firstName } : {}),
    ...(userData.lastName ? { lastName: userData.lastName } : {}),
    ...(userData.external_id && userData.external_id !== "guest" ? { external_id: userData.external_id } : {}),
  }
  runtimeUserData = merged
  saveBrowserMatchingCache(merged)
}

export function getPixelUserData(explicitUserData?: UserData): UserData | undefined {
  const cached = runtimeUserData || readBrowserMatchingCache()
  if (!cached && !explicitUserData) return undefined
  return {
    ...(cached || {}),
    ...(explicitUserData || {}),
  }
}

export function isExcludedPixelPath(pathname?: string | null): boolean {
  const path =
    pathname ?? (typeof window !== "undefined" ? window.location.pathname : "")
  return path === "/admin" || path.startsWith("/admin/")
}

export function hasTrackedPurchase(key?: string | null): boolean {
  if (typeof window === "undefined" || !key) return false
  const cleanKey = String(key).trim()
  if (!cleanKey) return false
  const storageKey = `tracked_purchase_${cleanKey}`
  try {
    if (sessionStorage.getItem(storageKey) === "true") return true
  } catch {}
  try {
    if (localStorage.getItem(storageKey) === "true") return true
  } catch {}
  return false
}

export function markPurchaseTracked(keys: Array<string | null | undefined>): void {
  if (typeof window === "undefined") return
  for (const key of keys) {
    if (!key) continue
    const cleanKey = String(key).trim()
    if (!cleanKey) continue
    const storageKey = `tracked_purchase_${cleanKey}`
    try {
      sessionStorage.setItem(storageKey, "true")
    } catch {}
    try {
      localStorage.setItem(storageKey, "true")
    } catch {}
  }
}

export function syncPixelAdvancedMatching(pixelId?: string | null, userData?: UserData | null): void {
  if (typeof window === "undefined") return
  if (isExcludedPixelPath()) return
  if (userData) setPixelUserData(userData)
  const targetId = pixelId && isValidMetaPixelId(pixelId) ? pixelId.trim() : getActivePixelId()
  if (!targetId || !isValidMetaPixelId(targetId)) return

  const matching = buildBrowserAdvancedMatching(getPixelUserData())
  if (!matching) return

  const sigs = getWindowInitSigs()
  const nextSig = getAdvancedMatchingSignature(matching)
  if (sigs[targetId] === nextSig) return

  const fbqFn = ensureFbq()
  if (typeof fbqFn !== "function") return
  try {
    fbqFn("init", targetId, matching)
    initializedInWindow.add(targetId)
    sigs[targetId] = nextSig
  } catch {}
}

export function setRuntimePrimaryPixelId(pixelId: string | null): void {
  const clean = pixelId && isValidMetaPixelId(pixelId) ? pixelId.trim() : null
  runtimePrimaryPixelId = clean
  if (typeof window !== "undefined") {
    ;(window as any).__GRABNEXT_PRIMARY_PIXEL__ = clean
  }
}

/**
 * Resolves the active Pixel ID with strict isolation:
 * Priority:
 * 1. URL param (?pixel= or ?pixel_id= or ?fb_pixel=)
 * 2. sessionStorage ("grabnext_active_pixel")
 * 3. explicitPixelId passed from product/action (Admin Product Form)
 * 4. Admin Panel Primary / Fallback Pixel (loaded from /api/pixels)
 * 5. Optional env fallback (FB_PIXEL_ID)
 */
export function getActivePixelId(explicitPixelId?: string | null): string {
  if (typeof window !== "undefined") {
    try {
      // 1. Highest priority: URL query param (?pixel=... or ?pixel_id=... or ?fb_pixel=...)
      const sp = new URLSearchParams(window.location.search)
      const urlPixel = sp.get("pixel") || sp.get("pixel_id") || sp.get("fb_pixel")
      if (urlPixel && isValidMetaPixelId(urlPixel)) {
        const clean = urlPixel.trim()
        sessionStorage.setItem("grabnext_active_pixel", clean)
        return clean
      }

      // 2. Second priority: Active pixel stored in browser session from earlier ad click
      const stored = sessionStorage.getItem("grabnext_active_pixel")
      if (stored && isValidMetaPixelId(stored)) {
        return stored.trim()
      }
    } catch {}
  }

  // 3. Third priority: Explicit pixel assigned to this product in Admin Panel
  if (explicitPixelId && isValidMetaPixelId(explicitPixelId)) {
    const clean = explicitPixelId.trim()
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("grabnext_active_pixel", clean)
      } catch {}
    }
    return clean
  }

  // 4. Fourth priority: Admin Panel Primary / Default Fallback Pixel
  if (runtimePrimaryPixelId && isValidMetaPixelId(runtimePrimaryPixelId)) return runtimePrimaryPixelId
  if (typeof window !== "undefined" && isValidMetaPixelId((window as any).__GRABNEXT_PRIMARY_PIXEL__)) {
    return String((window as any).__GRABNEXT_PRIMARY_PIXEL__).trim()
  }

  // 5. Optional env fallback
  return isValidMetaPixelId(FB_PIXEL_ID) ? FB_PIXEL_ID : ""
}

export async function resolveActivePixelId(explicitPixelId?: string | null): Promise<string> {
  const immediate = getActivePixelId(explicitPixelId)
  if (immediate) return immediate

  if (typeof window === "undefined") return FB_PIXEL_ID

  if (!primaryPixelPromise) {
    primaryPixelPromise = fetch("/api/pixels")
      .then((res) => (res.ok ? res.json() : []))
      .then((pixels: any[]) => {
        if (!Array.isArray(pixels)) return ""
        const primary =
          pixels.find((p) => p.type === "facebook" && p.isActive && Number(p.isPrimary) === 1 && p.pixelId) ||
          pixels.find((p) => p.type === "facebook" && p.isActive && p.pixelId)
        const pid = primary?.pixelId ? String(primary.pixelId).trim() : ""
        if (pid) setRuntimePrimaryPixelId(pid)
        return pid
      })
      .catch(() => "")
      .finally(() => {
        primaryPixelPromise = null
      })
  }

  const resolved = await primaryPixelPromise
  return resolved || FB_PIXEL_ID
}

// ── TypeScript declarations ───────────────────────────────────────────────────
declare global {
  interface Window {
    fbq: (...args: any[]) => void
    _fbq: (...args: any[]) => void
  }
}

export type StandardEvent =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "AddPaymentInfo"
  | "Purchase"
  | "Lead"
  | "CompleteRegistration"

export interface UserData {
  email?: string
  phone?: string
  firstName?: string
  lastName?: string
  external_id?: string // e.g. user.uid
  client_ip_address?: string
  client_user_agent?: string
}

// ── Core safe fbq wrapper ─────────────────────────────────────────────────────
function ensureFbq(): any {
  if (typeof window === "undefined") return null
  const w = window as any
  if (typeof w.fbq === "function") return w.fbq

  // Initialize official Meta Pixel queue stub if not yet loaded
  const n: any = function () {
    n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments)
  }
  if (!w._fbq) w._fbq = n
  n.push = n
  n.loaded = true
  n.version = "2.0"
  n.queue = []
  w.fbq = n
  return n
}

function _fbq(
  action: "track" | "trackCustom" | "init" | "set",
  eventName: string,
  params?: Record<string, any>,
  options?: { eventID?: string }
): void {
  if (typeof window === "undefined") return
  const fbqFn = ensureFbq()
  if (typeof fbqFn !== "function") return
  if (!eventName || typeof eventName !== "string" || eventName.trim() === "") {
    console.warn("[Meta Pixel] Blocked: fbq called with empty or invalid event name.")
    return
  }

  const args: any[] = [action, eventName]
  if (params && Object.keys(params).length > 0) {
    args.push(params)
    if (options && Object.keys(options).length > 0) {
      args.push(options)
    }
  } else if (options && Object.keys(options).length > 0) {
    args.push({}) // must pass empty params if passing options as 4th arg
    args.push(options)
  }

  try {
    fbqFn.apply(null, args)
  } catch (err) {
    console.warn("[Meta Pixel] Execution warning:", err)
  }
}

/**
 * Single-Pixel isolated dispatch using Meta's official trackSingle / trackSingleCustom
 */
export function _fbqSingle(
  targetPixelId: string,
  action: "track" | "trackCustom",
  eventName: string,
  params?: Record<string, any>,
  options?: { eventID?: string },
  userData?: UserData
): void {
  if (typeof window === "undefined") return
  if (!isValidMetaPixelId(targetPixelId)) return
  const fbqFn = ensureFbq()
  if (typeof fbqFn !== "function") return
  if (!eventName || typeof eventName !== "string" || eventName.trim() === "") return

  const cleanPixelId = targetPixelId.trim()
  const matching = buildBrowserAdvancedMatching(userData)
  const matchingSig = getAdvancedMatchingSignature(matching)
  const sigs = getWindowInitSigs()
  const alreadyInit = initializedInWindow.has(cleanPixelId) || Object.prototype.hasOwnProperty.call(sigs, cleanPixelId)

  // Ensure target pixel is initialized and Advanced Matching (em, ph, fn, ln, external_id) is attached
  if (!alreadyInit || (matching && sigs[cleanPixelId] !== matchingSig)) {
    try {
      if (matching) {
        fbqFn("init", cleanPixelId, matching)
        sigs[cleanPixelId] = matchingSig
      } else {
        fbqFn("init", cleanPixelId)
        sigs[cleanPixelId] = ""
      }
      initializedInWindow.add(cleanPixelId)
    } catch {}
  }

  const singleAction = action === "trackCustom" ? "trackSingleCustom" : "trackSingle"
  const args: any[] = [singleAction, cleanPixelId, eventName]
  if (params && Object.keys(params).length > 0) {
    args.push(params)
    if (options && Object.keys(options).length > 0) {
      args.push(options)
    }
  } else if (options && Object.keys(options).length > 0) {
    args.push({})
    args.push(options)
  }

  try {
    fbqFn.apply(null, args)
  } catch (err) {
    console.warn(`[Meta Pixel trackSingle ${cleanPixelId}] warning:`, err)
  }
}

export { _fbq as fbq }

// ── CAPI Sync Helper (disabled unless NEXT_PUBLIC_ENABLE_META_CAPI="true") ───
const ENABLE_CAPI = process.env.NEXT_PUBLIC_ENABLE_META_CAPI === "true"

function dispatchIsolatedEvent(
  targetPixelId: string,
  eventName: StandardEvent | string,
  customData: Record<string, any>,
  userData: UserData,
  isCustom: boolean,
  explicitEventId?: string
) {
  if (isExcludedPixelPath()) return
  if (!isValidMetaPixelId(targetPixelId)) return

  const mergedUserData = getPixelUserData(userData)
  if (mergedUserData && buildBrowserAdvancedMatching(mergedUserData)) {
    setPixelUserData(mergedUserData)
  }

  const cleanExplicitEventId = explicitEventId?.trim()
  const eventId = cleanExplicitEventId
    ? cleanExplicitEventId
    : typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `evt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`

  const action = isCustom ? "trackCustom" : "track"

  // Strict isolation: Dispatch ONLY to targetPixelId with Advanced Matching
  _fbqSingle(targetPixelId, action, eventName, customData, { eventID: eventId }, mergedUserData)

  if (ENABLE_CAPI && typeof window !== "undefined") {
    const eventUrl = window.location.href

    fetch("/api/capi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        targetPixelId,
        eventName,
        eventUrl,
        eventId,
        customData,
        userData: mergedUserData || {},
      }),
    }).catch(err => {
      if (process.env.NODE_ENV !== "production") {
        console.error("[CAPI] Failed to dispatch event:", err)
      }
    })
  }
}

export function trackEventWithCAPI(
  eventName: StandardEvent | string,
  customData: Record<string, any> = {},
  userData: UserData = {},
  isCustom = false,
  explicitPixelId?: string | null,
  explicitEventId?: string
) {
  if (isExcludedPixelPath()) return
  const targetPixelId = getActivePixelId(explicitPixelId)
  if (targetPixelId) {
    dispatchIsolatedEvent(targetPixelId, eventName, customData, userData, isCustom, explicitEventId)
    return
  }

  // Admin-configured primary pixel hasn't finished loading yet; resolve it asynchronously
  resolveActivePixelId(explicitPixelId).then((resolvedId) => {
    if (resolvedId) {
      dispatchIsolatedEvent(resolvedId, eventName, customData, userData, isCustom, explicitEventId)
    }
  })
}

// ── Standard event helpers (Meta + GA4 Dual Tracker) ──────────────────────────

export function trackPageView(userData?: UserData, pixelId?: string | null): void {
  trackEventWithCAPI("PageView", {}, userData, false, pixelId)
}

export function trackViewContent(params: {
  content_name: string
  content_category?: string
  content_ids: string[]
  contents?: Array<{ id: string; quantity: number; item_price?: number }>
  value: number
  currency?: string
}, userData?: UserData, pixelId?: string | null): void {
  const cleanValue = Math.max(0, Number(params.value) || 0)
  const cleanCurrency = normalizeMetaCurrency(params.currency)
  trackEventWithCAPI("ViewContent", {
    content_type: "product",
    ...params,
    value: cleanValue,
    currency: cleanCurrency,
  }, userData, false, pixelId)

  // Dual Track in Google Analytics (GA4)
  gaViewItem({
    id: params.content_ids[0] || "product",
    name: params.content_name,
    category: params.content_category,
    price: cleanValue,
  })
}

export function trackAddToCart(params: {
  content_name: string
  content_ids: string[]
  contents?: Array<{ id: string; quantity: number; item_price?: number }>
  value: number
  currency?: string
}, userData?: UserData, pixelId?: string | null): void {
  const cleanValue = Math.max(0, Number(params.value) || 0)
  const cleanCurrency = normalizeMetaCurrency(params.currency)
  trackEventWithCAPI("AddToCart", {
    content_type: "product",
    ...params,
    value: cleanValue,
    currency: cleanCurrency,
  }, userData, false, pixelId)

  // Dual Track in Google Analytics (GA4)
  gaAddToCart({
    id: params.content_ids[0] || "product",
    name: params.content_name,
    price: cleanValue,
    quantity: params.contents?.[0]?.quantity || 1,
  })
}

export function trackInitiateCheckout(params: {
  value: number
  num_items?: number
  content_ids?: string[]
  contents?: Array<{ id: string; quantity: number; item_price?: number }>
  currency?: string
}, userData?: UserData, pixelId?: string | null): void {
  const cleanValue = Math.max(0, Number(params.value) || 0)
  const cleanCurrency = normalizeMetaCurrency(params.currency)
  trackEventWithCAPI("InitiateCheckout", {
    ...params,
    value: cleanValue,
    currency: cleanCurrency,
  }, userData, false, pixelId)

  // Dual Track in Google Analytics (GA4)
  gaBeginCheckout({
    value: cleanValue,
    items: params.contents?.map((c) => ({ id: c.id, name: c.id, price: c.item_price || cleanValue })),
  })
}

export function trackAddPaymentInfo(params: {
  value: number
  num_items?: number
  content_ids?: string[]
  contents?: Array<{ id: string; quantity: number; item_price?: number }>
  currency?: string
}, userData?: UserData, pixelId?: string | null): void {
  const cleanValue = Math.max(0, Number(params.value) || 0)
  const cleanCurrency = normalizeMetaCurrency(params.currency)
  trackEventWithCAPI("AddPaymentInfo", {
    ...params,
    value: cleanValue,
    currency: cleanCurrency,
  }, userData, false, pixelId)
}

export function trackPurchase(params: {
  order_id?: string
  value: number
  content_ids?: string[]
  contents?: Array<{ id: string; quantity: number; item_price?: number }>
  currency?: string
}, userData?: UserData, pixelId?: string | null): void {
  const rawValue = Number(params.value)
  const sanitizedCurrency = normalizeMetaCurrency(params.currency)
  const sanitizedContentIds = Array.isArray(params.content_ids) && params.content_ids.length > 0
    ? params.content_ids.map(String)
    : ["grabnext_digital_item"]

  const safeValueForItems = Number.isFinite(rawValue) && rawValue > 0 ? Math.round(rawValue * 100) / 100 : 0

  const sanitizedContents = Array.isArray(params.contents) && params.contents.length > 0
    ? params.contents.map((c) => {
        const itemPrice = Number(c.item_price)
        return {
          id: String(c.id),
          quantity: Math.max(1, Number(c.quantity) || 1),
          item_price: Number.isFinite(itemPrice) && itemPrice >= 0 ? Math.round(itemPrice * 100) / 100 : safeValueForItems,
        }
      })
    : sanitizedContentIds.map((id) => ({
        id,
        quantity: 1,
        item_price: safeValueForItems,
      }))

  // Meta requires Purchase `value` to be strictly greater than 0 for valid ROAS tracking
  if (Number.isFinite(rawValue) && rawValue > 0) {
    const sanitizedValue = Math.round(rawValue * 100) / 100
    const purchasePayload: Record<string, any> = {
      content_type: "product",
      currency: sanitizedCurrency,
      value: sanitizedValue,
      content_ids: sanitizedContentIds,
      contents: sanitizedContents,
      num_items: sanitizedContents.reduce((sum, item) => sum + (item.quantity || 1), 0),
    }
    let purchaseEventId: string | undefined
    if (params.order_id && String(params.order_id).trim()) {
      const cleanOrderId = String(params.order_id).trim()
      purchasePayload.order_id = cleanOrderId
      purchaseEventId = `purchase_${cleanOrderId}`
    }

    // Dispatch via Meta Pixel (fbq) strictly to the target pixel with deterministic eventID for dedup
    trackEventWithCAPI("Purchase", purchasePayload, userData, false, pixelId, purchaseEventId)
  } else if (process.env.NODE_ENV !== "production") {
    console.warn("[Meta Pixel] Skipped Purchase event because value <= 0:", params.value)
  }

  // Dual Track in Google Analytics (GA4)
  try {
    gaPurchase({
      transaction_id: params.order_id ? String(params.order_id) : `tx_${Date.now()}`,
      value: safeValueForItems,
      items: sanitizedContents.map((c) => ({ id: c.id, name: c.id, price: c.item_price || safeValueForItems })),
    })
  } catch {}
}

export function trackLead(params?: {
  content_name?: string
  value?: number
  currency?: string
}, userData?: UserData, pixelId?: string | null): void {
  trackEventWithCAPI("Lead", params || {}, userData, false, pixelId)
}

export function trackCompleteRegistration(params?: {
  content_name?: string
  status?: boolean | string
}, userData?: UserData, pixelId?: string | null): void {
  trackEventWithCAPI("CompleteRegistration", params || {}, userData, false, pixelId)
}
