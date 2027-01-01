export const runtime = 'edge'
import { NextResponse } from 'next/server'
import { executeQuery } from '@/lib/db'
import { isAdminSession } from '@/lib/admin-auth'
import { ensureSupportTables } from '@/lib/support-chat'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const isAdmin = await isAdminSession()
    if (!isAdmin) {
      return NextResponse.json({ unread: 0, waiting: 0 }, { status: 403 })
    }

    await ensureSupportTables()
    const rows = (await executeQuery(`
      SELECT
        SUM(CASE WHEN unread_by_admin > 0 THEN 1 ELSE 0 END) AS unreadCount,
        SUM(CASE WHEN status = 'waiting_admin' THEN 1 ELSE 0 END) AS waitingCount
      FROM support_conversations
    `)) as any[]

    return NextResponse.json(
      {
        unread: Number(rows?.[0]?.unreadCount || 0),
        waiting: Number(rows?.[0]?.waitingCount || 0),
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch {
    return NextResponse.json({ unread: 0, waiting: 0 })
  }
}
