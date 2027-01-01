export const runtime = 'edge'
import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/db'
import { getSession } from '@/lib/session'
import {
  ensureSupportTables,
  generateId,
  generateSessionToken,
  constantTimeEqual,
  getSupportSettings,
} from '@/lib/support-chat'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    await ensureSupportTables()
    const url = new URL(request.url)
    const id = (url.searchParams.get('id') || '').trim()
    const token = (url.searchParams.get('token') || '').trim()
    const afterRaw = url.searchParams.get('after')
    const afterTs = afterRaw ? parseInt(afterRaw, 10) : 0
    const isDelta = Number.isFinite(afterTs) && afterTs > 0

    if (!id || !token) {
      return NextResponse.json({ error: 'Conversation id and token are required' }, { status: 400 })
    }

    const convRows = (await executeQuery(
      'SELECT * FROM support_conversations WHERE id = ? LIMIT 1',
      [id]
    )) as any[]

    if (!Array.isArray(convRows) || convRows.length === 0) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }

    const conv = convRows[0]
    if (!constantTimeEqual(String(conv.session_token || ''), token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const messages = isDelta
      ? ((await executeQuery(
          'SELECT id, conversation_id, sender, content, attachment_url, created_at FROM support_messages WHERE conversation_id = ? AND created_at > ? ORDER BY created_at ASC',
          [id, afterTs]
        )) as any[])
      : ((await executeQuery(
          'SELECT id, conversation_id, sender, content, attachment_url, created_at FROM support_messages WHERE conversation_id = ? ORDER BY created_at ASC',
          [id]
        )) as any[])

    return NextResponse.json(
      {
        delta: isDelta,
        conversation: {
          id: conv.id,
          visitorName: conv.visitor_name,
          visitorEmail: conv.visitor_email,
          orderId: conv.order_id,
          status: conv.status || 'open',
          aiEnabled: Number(conv.ai_enabled ?? 1) === 1,
          lastMessageAt: conv.last_message_at,
          createdAt: conv.created_at,
        },
        messages: Array.isArray(messages) ? messages : [],
      },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (err: any) {
    console.error('[Support Conversations GET]', err)
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureSupportTables()
    const body = await request.json().catch(() => ({}))
    const session = await getSession().catch(() => null)
    const settings = await getSupportSettings()

    const id = generateId('chat')
    const sessionToken = generateSessionToken()
    const now = Date.now()

    const visitorName =
      String(body.visitorName || session?.displayName || '').trim().slice(0, 80) || null
    const visitorEmail =
      String(body.visitorEmail || session?.email || '').trim().slice(0, 120) || null
    const orderId = String(body.orderId || '').trim().slice(0, 64) || null
    const userId = session?.uid || null

    await executeQuery(
      `INSERT INTO support_conversations (
        id, session_token, user_id, visitor_name, visitor_email, order_id,
        status, ai_enabled, unread_by_admin, last_message_preview, last_message_sender,
        last_message_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'open', 1, 0, ?, 'ai', ?, ?, ?)`,
      [
        id,
        sessionToken,
        userId,
        visitorName,
        visitorEmail,
        orderId,
        settings.supportAiWelcomeMessage.slice(0, 140),
        now,
        now,
        now,
      ]
    )

    const welcomeId = generateId('msg')
    await executeQuery(
      `INSERT INTO support_messages (id, conversation_id, sender, content, model, created_at)
       VALUES (?, ?, 'ai', ?, 'welcome', ?)`,
      [welcomeId, id, settings.supportAiWelcomeMessage, now]
    )

    return NextResponse.json({
      conversationId: id,
      sessionToken,
      conversation: {
        id,
        visitorName,
        visitorEmail,
        orderId,
        status: 'open',
        aiEnabled: true,
        lastMessageAt: now,
        createdAt: now,
      },
      messages: [
        {
          id: welcomeId,
          conversation_id: id,
          sender: 'ai',
          content: settings.supportAiWelcomeMessage,
          created_at: now,
        },
      ],
    })
  } catch (err: any) {
    console.error('[Support Conversations POST]', err)
    return NextResponse.json({ error: err.message || 'Failed to start chat' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await ensureSupportTables()
    const body = await request.json().catch(() => ({}))
    const id = String(body.conversationId || '').trim()
    const token = String(body.sessionToken || '').trim()

    if (!id || !token) {
      return NextResponse.json({ error: 'Conversation id and token required' }, { status: 400 })
    }

    const rows = (await executeQuery(
      'SELECT * FROM support_conversations WHERE id = ? LIMIT 1',
      [id]
    )) as any[]
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }
    const conv = rows[0]
    if (!constantTimeEqual(String(conv.session_token || ''), token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const visitorName =
      body.visitorName !== undefined
        ? String(body.visitorName || '').trim().slice(0, 80) || null
        : conv.visitor_name
    const visitorEmail =
      body.visitorEmail !== undefined
        ? String(body.visitorEmail || '').trim().slice(0, 120) || null
        : conv.visitor_email
    const orderId =
      body.orderId !== undefined
        ? String(body.orderId || '').trim().slice(0, 64) || null
        : conv.order_id

    await executeQuery(
      `UPDATE support_conversations
       SET visitor_name = ?, visitor_email = ?, order_id = ?, updated_at = ?
       WHERE id = ?`,
      [visitorName, visitorEmail, orderId, Date.now(), id]
    )

    return NextResponse.json({
      success: true,
      conversation: {
        id,
        visitorName,
        visitorEmail,
        orderId,
        status: conv.status || 'open',
        aiEnabled: Number(conv.ai_enabled ?? 1) === 1,
      },
    })
  } catch (err: any) {
    console.error('[Support Conversations PATCH]', err)
    return NextResponse.json({ error: err.message || 'Update failed' }, { status: 500 })
  }
}
