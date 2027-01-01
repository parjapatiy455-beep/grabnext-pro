export const runtime = 'edge'
import { NextRequest, NextResponse } from 'next/server'
import { getRequestContext } from '@cloudflare/next-on-pages'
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
  getClientIp,
  checkSupportRateLimit,
  validateAttachmentUrl,
  notifyAdminSupportAlert,
  clearSupportUnreadCache,
} from '@/lib/support-chat'

export const dynamic = 'force-dynamic'

function runBg(promise: Promise<unknown>) {
  try {
    const ctx = getRequestContext()
    if (ctx?.ctx?.waitUntil) {
      ctx.ctx.waitUntil(promise)
      return
    }
  } catch {}
  promise.catch((e) => console.warn('[SupportChat BG]', e))
}

export async function POST(request: NextRequest) {
  try {
    await ensureSupportTables()
    const body = await request.json().catch(() => ({}))
    const rawContent = String(body.content || '').trim().slice(0, 2000)
    const attachmentUrl = validateAttachmentUrl(body.attachmentUrl)
    const content = rawContent || (attachmentUrl ? 'Shared a screenshot' : '')
    const skipAi = body.skipAi === true
    const source = body.source === 'contact_form' ? 'contact_form' : 'chat'

    if (!content) {
      return NextResponse.json({ error: 'Message content or screenshot is required' }, { status: 400 })
    }

    // Rate limiting (protects NVIDIA API quota & D1 from spam)
    const ip = getClientIp(request)
    const rl = await checkSupportRateLimit({
      ip,
      maxPerMinute: source === 'contact_form' ? 3 : 8,
      maxPerHour: source === 'contact_form' ? 12 : 45,
    })
    if (!rl.allowed) {
      return NextResponse.json(
        { error: rl.reason || 'Too many messages. Please slow down.' },
        {
          status: 429,
          headers: rl.retryAfterSec ? { 'Retry-After': String(rl.retryAfterSec) } : undefined,
        }
      )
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

    // Auto-detect ORD-... pattern if user typed one directly in chat
    const orderMatch = content.match(/\b(ORD[-_A-Z0-9]{5,})\b/i)
    const detectedFromText = orderMatch ? orderMatch[1].toUpperCase() : null

    if (!conv) {
      conversationId = generateId('chat')
      sessionToken = generateSessionToken()
      const visitorName =
        String(body.visitorName || session?.displayName || '').trim().slice(0, 80) || null
      const visitorEmail =
        String(body.visitorEmail || session?.email || '').trim().slice(0, 120) || null
      const orderId =
        String(body.orderId || detectedFromText || '').trim().slice(0, 64) || null
      const userId = session?.uid || null

      await executeQuery(
        `INSERT INTO support_conversations (
          id, session_token, user_id, visitor_name, visitor_email, order_id,
          status, ai_enabled, unread_by_admin, last_message_preview, last_message_sender,
          last_message_at, client_ip, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'user', ?, ?, ?, ?)`,
        [
          conversationId,
          sessionToken,
          userId,
          visitorName,
          visitorEmail,
          orderId,
          skipAi ? 'waiting_admin' : 'open',
          skipAi ? 0 : 1,
          await sanitizePreview(content),
          now,
          ip,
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
        status: skipAi ? 'waiting_admin' : 'open',
        ai_enabled: skipAi ? 0 : 1,
      }
    } else {
      const newName =
        body.visitorName?.trim() ? String(body.visitorName).trim().slice(0, 80) : conv.visitor_name
      const newEmail =
        body.visitorEmail?.trim() ? String(body.visitorEmail).trim().slice(0, 120) : conv.visitor_email
      const newOrderId =
        body.orderId?.trim()
          ? String(body.orderId).trim().slice(0, 64)
          : conv.order_id || detectedFromText
      const newUserId = conv.user_id || session?.uid || null

      conv.visitor_name = newName
      conv.visitor_email = newEmail
      conv.order_id = newOrderId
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
          newOrderId,
          newUserId,
          await sanitizePreview(content),
          now,
          now,
          conversationId,
        ]
      )
    }

    // Save user message (with optional screenshot attachment)
    const userMsgId = generateId('msg')
    await executeQuery(
      `INSERT INTO support_messages (id, conversation_id, sender, content, model, attachment_url, created_at)
       VALUES (?, ?, 'user', ?, NULL, ?, ?)`,
      [userMsgId, conversationId, content, attachmentUrl, now]
    )
    clearSupportUnreadCache()

    const userMessage = {
      id: userMsgId,
      conversation_id: conversationId,
      sender: 'user' as const,
      content,
      attachment_url: attachmentUrl,
      created_at: now,
    }

    const convAiEnabled = Number(conv.ai_enabled ?? 1) === 1
    const shouldAiReply = !skipAi && settings.supportAiEnabled && convAiEnabled

    if (!shouldAiReply) {
      await executeQuery(
        `UPDATE support_conversations SET status = 'waiting_admin', updated_at = ? WHERE id = ?`,
        [now, conversationId]
      )
      runBg(
        notifyAdminSupportAlert({
          conversationId,
          visitorName: conv.visitor_name,
          visitorEmail: conv.visitor_email,
          orderId: conv.order_id,
          messagePreview: content,
          reason: source === 'contact_form' ? 'Contact Form Message' : 'Waiting for Admin Reply',
        })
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
      'SELECT sender, content, attachment_url FROM support_messages WHERE conversation_id = ? ORDER BY created_at ASC LIMIT 20',
      [conversationId]
    )) as any[]

    const orderContext = await buildOrderContext({
      userId: conv.user_id,
      orderId: conv.order_id,
      visitorEmail: conv.visitor_email,
    })

    const aiHistory = Array.isArray(historyRows)
      ? historyRows.map((r) => ({
          sender: r.sender,
          content: r.attachment_url
            ? `${r.content} [User attached a screenshot image]`
            : r.content,
        }))
      : [{ sender: 'user' as const, content }]

    const aiRes = await generateSupportAIReply({
      settings,
      history: aiHistory,
      orderContext,
    })

    const aiNow = Date.now()
    const aiMsgId = generateId('msg')
    await executeQuery(
      `INSERT INTO support_messages (id, conversation_id, sender, content, model, attachment_url, created_at)
       VALUES (?, ?, 'ai', ?, ?, NULL, ?)`,
      [aiMsgId, conversationId, aiRes.reply, aiRes.model, aiNow]
    )

    const needsAdmin = !aiRes.ok || Boolean(attachmentUrl)
    const nextStatus = needsAdmin ? 'waiting_admin' : 'open'
    await executeQuery(
      `UPDATE support_conversations
       SET status = ?, last_message_preview = ?, last_message_sender = 'ai',
           last_message_at = ?, updated_at = ?
       WHERE id = ?`,
      [nextStatus, await sanitizePreview(aiRes.reply), aiNow, aiNow, conversationId]
    )

    if (needsAdmin) {
      runBg(
        notifyAdminSupportAlert({
          conversationId,
          visitorName: conv.visitor_name,
          visitorEmail: conv.visitor_email,
          orderId: conv.order_id,
          messagePreview: content,
          reason: attachmentUrl ? 'User Sent Screenshot' : 'AI Fallback — Needs Human Help',
        })
      )
    }

    return NextResponse.json({
      conversationId,
      sessionToken,
      userMessage,
      aiMessage: {
        id: aiMsgId,
        conversation_id: conversationId,
        sender: 'ai' as const,
        content: aiRes.reply,
        attachment_url: null,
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
