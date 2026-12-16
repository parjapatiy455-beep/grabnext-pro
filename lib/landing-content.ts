import type { LandingSection } from '@/lib/types'

export function sanitizeLandingSlug(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
}

export function parseLandingContent(raw: unknown): {
  htmlContent: string | null
  sections: LandingSection[]
} {
  if (!raw) return { htmlContent: null, sections: [] }

  if (Array.isArray(raw)) {
    return { htmlContent: null, sections: raw as LandingSection[] }
  }

  if (typeof raw === 'object') {
    const obj = raw as Record<string, any>
    if (obj.format === 'html') {
      return { htmlContent: typeof obj.html === 'string' ? obj.html : '', sections: [] }
    }
    return { htmlContent: null, sections: [] }
  }

  if (typeof raw === 'string') {
    const trimmed = raw.trim()
    if (!trimmed) return { htmlContent: null, sections: [] }

    try {
      let parsed: any = JSON.parse(trimmed)
      if (typeof parsed === 'string') {
        try {
          parsed = JSON.parse(parsed)
        } catch {
          return { htmlContent: parsed, sections: [] }
        }
      }
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && parsed.format === 'html') {
        return { htmlContent: typeof parsed.html === 'string' ? parsed.html : '', sections: [] }
      }
      if (Array.isArray(parsed)) {
        return { htmlContent: null, sections: parsed as LandingSection[] }
      }
      if (typeof parsed === 'string') {
        return { htmlContent: parsed, sections: [] }
      }
    } catch {
      if (trimmed.includes('<') || trimmed.includes('-->')) {
        return { htmlContent: raw, sections: [] }
      }
    }
  }

  return { htmlContent: null, sections: [] }
}
