export const runtime = 'edge'
import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/db'
import { isAdminSession } from '@/lib/admin-auth'
import {
  ensureSupportTables,
  cleanupOldResolvedChats,
} from '@/lib/support-chat'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const isAdmin = await isAdminSession()
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    await ensureSupportTables()
    // Opportunistically auto-clean resolved chats older than 30 days (2% chance)
    if (Math.random() < 0.02) {
      cleanupOldResolvedChats(30).catch(() => {})
    }
    const url = new URL(request.url)
    const statusFilter = (url.searchParams.get('status') || '').trim()
    const q = (url.searchParams.get('q') || '').trim().toLowerCase()

    const where: string[] = []
    const params: any[] = []

    if (statusFilter && statusFilter !== 'all') {
      if (statusFilter === 'unread') {
        where.push('c.unread_by_admin > 0')
      } else {
        where.push('c.status = ?')
        params.push(statusFilter)
      }
    }

    if (q) {
      const like = `%${q}%`
      where.push(
        '(LOWER(COALESCE(c.visitor_name, "")) LIKE ? OR LOWER(COALESCE(c.visitor_email, "")) LIKE ? OR LOWER(COALESCE(c.order_id, "")) LIKE ? OR LOWER(COALESCE(c.last_message_preview, "")) LIKE ? OR LOWER(c.id) LIKE ?)'
      )
      params.push(like, like, like, like, like)
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''

    const rows = (await executeQuery(
      `SELECT
        c.id, c.user_id, c.visitor_name, c.visitor_email, c.order_id,
        c.status, c.ai_enabled, c.unread_by_admin,
        c.last_message_preview, c.last_message_sender, c.last_message_at,
        c.created_at, c.updated_at,
        (SELECT COUNT(*) FROM support_messages m WHERE m.conversation_id = c.id) AS message_count
       FROM support_conversations c
       ${whereSql}
       ORDER BY COALESCE(c.last_message_at, c.created_at) DESC
       LIMIT 100`,
      params
    )) as any[]

    const statsRows = (await executeQuery(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) AS openCount,
        SUM(CASE WHEN status = 'waiting_admin' THEN 1 ELSE 0 END) AS waitingCount,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolvedCount,
        SUM(CASE WHEN unread_by_admin > 0 THEN 1 ELSE 0 END) AS unreadCount
      FROM support_conversations
    `)) as any[]

    const st = statsRows?.[0] || {}

    return NextResponse.json(
      {
        conversations: Array.isArray(rows)
          ? rows.map((r) => ({
              id: r.id,
              userId: r.user_id,
              visitorName: r.visitor_name,
              visitorEmail: r.visitor_email,
              orderId: r.order_id,
              status: r.status || 'open',
              aiEnabled: Number(r.ai_enabled ?? 1) === 1,
              unreadByAdmin: Number(r.unread_by_admin || 0),
              lastMessagePreview: r.last_message_preview || '',
              lastMessageSender: r.last_message_sender || 'ai',
              lastMessageAt: r.last_message_at || r.created_at,
              createdAt: r.created_at,
              updatedAt: r.updated_at,
              messageCount: Number(r.message_count || 0),
            }))
          : [],
        stats: {
          total: Number(st.total || 0),
          open: Number(st.openCount || 0),
          waiting: Number(st.waitingCount || 0),
          resolved: Number(st.resolvedCount || 0),
          unread: Number(st.unreadCount || 0),
        },
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err: any) {
    console.error('[Admin Support Conversations GET]', err)
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 })
  }
}
