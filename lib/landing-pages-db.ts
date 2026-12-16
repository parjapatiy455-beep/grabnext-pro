import { executeQuery } from '@/lib/db'
import type { LandingSection } from '@/lib/types'

let tableChecked = false

export async function ensureLandingPagesTable(): Promise<void> {
  if (tableChecked) return

  await executeQuery(`
    CREATE TABLE IF NOT EXISTS landing_pages (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT UNIQUE,
      sections TEXT NOT NULL DEFAULT '[]',
      productIds TEXT DEFAULT '[]',
      isPublished INTEGER DEFAULT 0,
      showHeader INTEGER DEFAULT 1,
      showFooter INTEGER DEFAULT 1,
      createdAt INTEGER,
      updatedAt INTEGER
    )
  `)

  await executeQuery('ALTER TABLE landing_pages ADD COLUMN showHeader INTEGER DEFAULT 1').catch(() => {})
  await executeQuery('ALTER TABLE landing_pages ADD COLUMN showFooter INTEGER DEFAULT 1').catch(() => {})
  tableChecked = true
}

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
