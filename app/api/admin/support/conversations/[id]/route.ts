export const runtime = 'edge'
import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/db'
import { isAdminSession } from '@/lib/admin-auth'
import { ensureSupportTables, clearSupportUnreadCache } from '@/lib/support-chat'

export const dynamic = 'force-dynamic'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const isAdmin = await isAdminSession()
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    await ensureSupportTables()
    const id = params.id
    const url = new URL(request.url)
    const afterRaw = url.searchParams.get('after')
    const afterTs = afterRaw ? parseInt(afterRaw, 10) : 0
    const isDelta = Number.isFinite(afterTs) && afterTs > 0

    const convRows = (await executeQuery(
      'SELECT * FROM support_conversations WHERE id = ? LIMIT 1',
      [id]
    )) as any[]

    if (!Array.isArray(convRows) || convRows.length === 0) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }

    const c = convRows[0]
    const messages = isDelta
      ? ((await executeQuery(
          'SELECT id, conversation_id, sender, content, model, attachment_url, created_at FROM support_messages WHERE conversation_id = ? AND created_at > ? ORDER BY created_at ASC',
          [id, afterTs]
        )) as any[])
      : ((await executeQuery(
          'SELECT id, conversation_id, sender, content, model, attachment_url, created_at FROM support_messages WHERE conversation_id = ? ORDER BY created_at ASC',
          [id]
        )) as any[])

    if (Number(c.unread_by_admin || 0) > 0) {
      await executeQuery(
        'UPDATE support_conversations SET unread_by_admin = 0 WHERE id = ?',
        [id]
      ).catch(() => {})
      clearSupportUnreadCache()
    }

    return NextResponse.json(
      {
        delta: isDelta,
        conversation: {
          id: c.id,
          userId: c.user_id,
          visitorName: c.visitor_name,
          visitorEmail: c.visitor_email,
          orderId: c.order_id,
          status: c.status || 'open',
          aiEnabled: Number(c.ai_enabled ?? 1) === 1,
          unreadByAdmin: 0,
          lastMessagePreview: c.last_message_preview || '',
          lastMessageSender: c.last_message_sender || 'ai',
          lastMessageAt: c.last_message_at || c.created_at,
          createdAt: c.created_at,
          updatedAt: c.updated_at,
        },
        messages: Array.isArray(messages) ? messages : [],
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err: any) {
    console.error('[Admin Support Conv GET]', err)
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const isAdmin = await isAdminSession()
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    await ensureSupportTables()
    const id = params.id
    const body = await request.json().catch(() => ({}))

    const rows = (await executeQuery(
      'SELECT * FROM support_conversations WHERE id = ? LIMIT 1',
      [id]
    )) as any[]
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }
    const c = rows[0]

    const allowedStatuses = ['open', 'waiting_admin', 'resolved']
    const nextStatus =
      body.status && allowedStatuses.includes(body.status) ? body.status : c.status
    const nextAiEnabled =
      typeof body.aiEnabled === 'boolean'
        ? body.aiEnabled
          ? 1
          : 0
        : Number(c.ai_enabled ?? 1)

    await executeQuery(
      'UPDATE support_conversations SET status = ?, ai_enabled = ?, updated_at = ? WHERE id = ?',
      [nextStatus, nextAiEnabled, Date.now(), id]
    )
    clearSupportUnreadCache()

    return NextResponse.json({
      success: true,
      status: nextStatus,
      aiEnabled: nextAiEnabled === 1,
    })
  } catch (err: any) {
    console.error('[Admin Support Conv PATCH]', err)
    return NextResponse.json({ error: err.message || 'Update failed' }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const isAdmin = await isAdminSession()
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    await ensureSupportTables()
    await executeQuery('DELETE FROM support_messages WHERE conversation_id = ?', [params.id])
    await executeQuery('DELETE FROM support_conversations WHERE id = ?', [params.id])
    clearSupportUnreadCache()

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('[Admin Support Conv DELETE]', err)
    return NextResponse.json({ error: err.message || 'Delete failed' }, { status: 500 })
  }
}
