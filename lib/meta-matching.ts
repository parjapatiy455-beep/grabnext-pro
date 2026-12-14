/**
 * Shared Meta (Facebook) Pixel & CAPI Advanced Matching normalization helpers.
 * Ensures browser `fbq('init', pixelId, userData)` and server `/api/capi`
 * produce identical normalized values before SHA-256 hashing.
 */

export interface MetaMatchUserData {
  email?: string
  phone?: string
  firstName?: string
  lastName?: string
  external_id?: string
}

const PIXEL_USER_CACHE_KEY = "grabnext_pixel_user_data"

/**
 * Validates that a Meta Pixel ID is a numeric string (10-22 digits).
 */
export function isValidMetaPixelId(pixelId?: string | null): boolean {
  if (!pixelId || typeof pixelId !== "string") return false
  return /^\d{10,22}$/.test(pixelId.trim())
}

/**
 * Normalizes currency to a strict 3-letter uppercase ISO code (defaults to "INR").
 */
export function normalizeMetaCurrency(currency?: string | null): string {
  if (!currency || typeof currency !== "string") return "INR"
  const clean = currency.trim().toUpperCase()
  return /^[A-Z]{3}$/.test(clean) ? clean : "INR"
}

/**
 * Normalizes phone numbers to digits-only format with India country code (91)
 * for 10-digit Indian mobile numbers, matching Meta's CAPI/Pixel spec.
 */
export function normalizeMetaPhone(phone?: string | null): string | undefined {
  if (!phone) return undefined
  const digits = String(phone).replace(/\D/g, "")
  if (digits.length < 7) return undefined
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `91${digits}`
  }
  return digits
}

/**
 * Extracts MetaMatchUserData from a user profile object.
 */
export function buildUserDataFromProfile(profile?: {
  uid?: string | null
  email?: string | null
  displayName?: string | null
  phone?: string | null
} | null): MetaMatchUserData | undefined {
  if (!profile) return undefined
  const cleanName = profile.displayName?.trim() || ""
  const nameParts = cleanName ? cleanName.split(/\s+/) : []
  const userData: MetaMatchUserData = {
    email: profile.email?.trim() || undefined,
    phone: profile.phone?.trim() || undefined,
    firstName: nameParts[0] || undefined,
    lastName: nameParts.length > 1 ? nameParts.slice(1).join(" ") : undefined,
    external_id: profile.uid?.trim() || undefined,
  }
  return buildBrowserAdvancedMatching(userData) ? userData : undefined
}

/**
 * Builds the unhashed Advanced Matching object for Meta Pixel `fbq('init', id, data)`.
 * Meta's fbevents.js automatically normalizes and SHA-256 hashes these fields in the browser.
 * Returns undefined if no user identifier is available.
 */
export function buildBrowserAdvancedMatching(
  userData?: MetaMatchUserData
): Record<string, string> | undefined {
  if (!userData) return undefined

  const payload: Record<string, string> = {}

  const cleanEmail = userData.email?.trim().toLowerCase()
  if (cleanEmail && cleanEmail.includes("@")) {
    payload.em = cleanEmail
  }

  const cleanPhone = normalizeMetaPhone(userData.phone)
  if (cleanPhone) {
    payload.ph = cleanPhone
  }

  const cleanFn = userData.firstName?.trim().toLowerCase()
  if (cleanFn) {
    payload.fn = cleanFn
  }

  const cleanLn = userData.lastName?.trim().toLowerCase()
  if (cleanLn) {
    payload.ln = cleanLn
  }

  const cleanExtId = userData.external_id?.trim()
  if (cleanExtId && cleanExtId !== "guest") {
    payload.external_id = cleanExtId
  }

  if (Object.keys(payload).length === 0) {
    return undefined
  }

  payload.country = "in"
  return payload
}

/**
 * Returns a deterministic signature string for an Advanced Matching payload.
 */
export function getAdvancedMatchingSignature(matching?: Record<string, string>): string {
  if (!matching) return ""
  return Object.keys(matching)
    .sort()
    .map((k) => `${k}:${matching[k]}`)
    .join("|")
}

/**
 * Saves normalized browser Advanced Matching data into sessionStorage for cross-page persistence.
 */
export function saveBrowserMatchingCache(userData?: MetaMatchUserData | null): void {
  if (typeof window === "undefined") return
  try {
    if (!userData) {
      sessionStorage.removeItem(PIXEL_USER_CACHE_KEY)
      return
    }
    const matching = buildBrowserAdvancedMatching(userData)
    if (!matching) return
    sessionStorage.setItem(PIXEL_USER_CACHE_KEY, JSON.stringify(matching))
  } catch {}
}

/**
 * Reads cached browser Advanced Matching data from sessionStorage as MetaMatchUserData.
 */
export function readBrowserMatchingCache(): MetaMatchUserData | undefined {
  if (typeof window === "undefined") return undefined
  try {
    const raw = sessionStorage.getItem(PIXEL_USER_CACHE_KEY)
    if (!raw) return undefined
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object") return undefined
    return {
      email: typeof parsed.em === "string" ? parsed.em : undefined,
      phone: typeof parsed.ph === "string" ? parsed.ph : undefined,
      firstName: typeof parsed.fn === "string" ? parsed.fn : undefined,
      lastName: typeof parsed.ln === "string" ? parsed.ln : undefined,
      external_id: typeof parsed.external_id === "string" ? parsed.external_id : undefined,
    }
  } catch {
    return undefined
  }
}
