import { executeQuery } from '@/lib/db'
export { sanitizeLandingSlug, parseLandingContent } from '@/lib/landing-content'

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
