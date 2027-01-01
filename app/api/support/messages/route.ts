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
  buildOrderContext,
  generateSupportAIReply,
  sanitizePreview,
} from '@/lib/support-chat'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    await ensureSupportTables()
    const body = await request.json().catch(() => ({}))
    const content = String(body.content || '').trim().slice(0, 2000)

    if (!content) {
      return NextResponse.json({ error: 'Message content is required' }, { status: 400 })
    }

    const session = await getSession().catch(() => null)
    const settings = await getSupportSettings()
    const now = Date.now()

    let conversationId = String(body.conversationId || '').trim()
    let sessionToken = String(body.sessionToken || '').trim()
    let conv: any = null

    if (conversationId && sessionToken) {
      const rows = (await executeQuery(
        'SELECT * FROM support_conversations WHERE id = ? LIMIT 1',
        [conversationId]
      )) as any[]
      if (Array.isArray(rows) && rows.length > 0) {
        if (!constantTimeEqual(String(rows[0].session_token || ''), sessionToken)) {
          return NextResponse.json({ error: 'Invalid session token' }, { status: 403 })
        }
        conv = rows[0]
      }
    }

    // Create conversation automatically if missing or expired
    if (!conv) {
      conversationId = generateId('chat')
      sessionToken = generateSessionToken()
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
        ) VALUES (?, ?, ?, ?, ?, ?, 'open', 1, 1, ?, 'user', ?, ?, ?)`,
        [
          conversationId,
          sessionToken,
          userId,
          visitorName,
          visitorEmail,
          orderId,
          await sanitizePreview(content),
          now,
          now,
          now,
        ]
      )
      conv = {
        id: conversationId,
        session_token: sessionToken,
        user_id: userId,
        visitor_name: visitorName,
        visitor_email: visitorEmail,
        order_id: orderId,
        status: 'open',
        ai_enabled: 1,
      }
    } else {
      // Update optional metadata if provided
      const newName =
        body.visitorName?.trim() ? String(body.visitorName).trim().slice(0, 80) : conv.visitor_name
      const newEmail =
        body.visitorEmail?.trim() ? String(body.visitorEmail).trim().slice(0, 120) : conv.visitor_email
      const newOrderId =
        body.orderId?.trim() ? String(body.orderId).trim().slice(0, 64) : conv.order_id
      const newUserId = conv.user_id || session?.uid || null

      // Auto-detect ORD-... pattern if user typed one directly in chat
      let detectedOrderId = newOrderId
      if (!detectedOrderId) {
        const match = content.match(/\b(ORD[-_A-Z0-9]{5,})\b/i)
        if (match) detectedOrderId = match[1].toUpperCase()
      }

      conv.visitor_name = newName
      conv.visitor_email = newEmail
      conv.order_id = detectedOrderId
      conv.user_id = newUserId

      await executeQuery(
        `UPDATE support_conversations
         SET visitor_name = ?, visitor_email = ?, order_id = ?, user_id = ?,
             status = CASE WHEN status = 'resolved' THEN 'open' ELSE status END,
             unread_by_admin = unread_by_admin + 1,
             last_message_preview = ?, last_message_sender = 'user', last_message_at = ?, updated_at = ?
         WHERE id = ?`,
        [
          newName,
          newEmail,
          detectedOrderId,
          newUserId,
          await sanitizePreview(content),
          now,
          now,
          conversationId,
        ]
      )
    }

    // Save user message
    const userMsgId = generateId('msg')
    await executeQuery(
      `INSERT INTO support_messages (id, conversation_id, sender, content, model, created_at)
       VALUES (?, ?, 'user', ?, NULL, ?)`,
      [userMsgId, conversationId, content, now]
    )

    const userMessage = {
      id: userMsgId,
      conversation_id: conversationId,
      sender: 'user' as const,
      content,
      created_at: now,
    }

    // Check if AI should auto-reply
    const convAiEnabled = Number(conv.ai_enabled ?? 1) === 1
    const shouldAiReply = settings.supportAiEnabled && convAiEnabled

    if (!shouldAiReply) {
      await executeQuery(
        `UPDATE support_conversations SET status = 'waiting_admin', updated_at = ? WHERE id = ?`,
        [now, conversationId]
      )
      return NextResponse.json({
        conversationId,
        sessionToken,
        userMessage,
        aiMessage: null,
        aiPaused: true,
        conversation: {
          id: conversationId,
          visitorName: conv.visitor_name,
          visitorEmail: conv.visitor_email,
          orderId: conv.order_id,
          status: 'waiting_admin',
          aiEnabled: convAiEnabled,
        },
      })
    }

    // Fetch history + order context for NVIDIA AI
    const historyRows = (await executeQuery(
      'SELECT sender, content FROM support_messages WHERE conversation_id = ? ORDER BY created_at ASC LIMIT 20',
      [conversationId]
    )) as any[]

    const orderContext = await buildOrderContext({
      userId: conv.user_id,
      orderId: conv.order_id,
      visitorEmail: conv.visitor_email,
    })

    const aiRes = await generateSupportAIReply({
      settings,
      history: Array.isArray(historyRows)
        ? historyRows.map((r) => ({ sender: r.sender, content: r.content }))
        : [{ sender: 'user', content }],
      orderContext,
    })

    const aiNow = Date.now()
    const aiMsgId = generateId('msg')
    await executeQuery(
      `INSERT INTO support_messages (id, conversation_id, sender, content, model, created_at)
       VALUES (?, ?, 'ai', ?, ?, ?)`,
      [aiMsgId, conversationId, aiRes.reply, aiRes.model, aiNow]
    )

    const nextStatus = aiRes.ok ? 'open' : 'waiting_admin'
    await executeQuery(
      `UPDATE support_conversations
       SET status = ?, last_message_preview = ?, last_message_sender = 'ai',
           last_message_at = ?, updated_at = ?
       WHERE id = ?`,
      [nextStatus, await sanitizePreview(aiRes.reply), aiNow, aiNow, conversationId]
    )

    return NextResponse.json({
      conversationId,
      sessionToken,
      userMessage,
      aiMessage: {
        id: aiMsgId,
        conversation_id: conversationId,
        sender: 'ai' as const,
        content: aiRes.reply,
        created_at: aiNow,
      },
      aiPaused: false,
      conversation: {
        id: conversationId,
        visitorName: conv.visitor_name,
        visitorEmail: conv.visitor_email,
        orderId: conv.order_id,
        status: nextStatus,
        aiEnabled: true,
      },
    })
  } catch (err: any) {
    console.error('[Support Messages POST]', err)
    return NextResponse.json({ error: err.message || 'Failed to send message' }, { status: 500 })
  }
}
