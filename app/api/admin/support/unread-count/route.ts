export const runtime = 'edge'
import { NextResponse } from 'next/server'
import { executeQuery } from '@/lib/db'
import { isAdminSession } from '@/lib/admin-auth'
import {
  ensureSupportTables,
  getCachedUnreadCount,
  setCachedUnreadCount,
} from '@/lib/support-chat'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const isAdmin = await isAdminSession()
    if (!isAdmin) {
      return NextResponse.json({ unread: 0, waiting: 0 }, { status: 403 })
    }

    const cached = getCachedUnreadCount()
    if (cached) {
      return NextResponse.json(cached, {
        headers: { 'Cache-Control': 'private, no-store' },
      })
    }

    await ensureSupportTables()
    // Uses indexed WHERE predicates instead of full-table SUM(CASE...) scan
    const [unreadRows, waitingRows] = (await Promise.all([
      executeQuery('SELECT COUNT(*) AS cnt FROM support_conversations WHERE unread_by_admin > 0'),
      executeQuery("SELECT COUNT(*) AS cnt FROM support_conversations WHERE status = 'waiting_admin'"),
    ])) as [any[], any[]]

    const result = {
      unread: Number(unreadRows?.[0]?.cnt || 0),
      waiting: Number(waitingRows?.[0]?.cnt || 0),
    }
    setCachedUnreadCount(result, 15_000)

    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'private, no-store' },
    })
  } catch {
    return NextResponse.json({ unread: 0, waiting: 0 })
  }
}
