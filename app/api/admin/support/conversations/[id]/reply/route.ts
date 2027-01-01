export const runtime = 'edge'
import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/db'
import { isAdminSession } from '@/lib/admin-auth'
import {
  ensureSupportTables,
  generateId,
  getSupportSettings,
  buildOrderContext,
  generateSupportAIReply,
  sanitizePreview,
} from '@/lib/support-chat'

export const dynamic = 'force-dynamic'

export async function POST(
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

    const convRows = (await executeQuery(
      'SELECT * FROM support_conversations WHERE id = ? LIMIT 1',
      [id]
    )) as any[]
    if (!Array.isArray(convRows) || convRows.length === 0) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }
    const conv = convRows[0]
    const now = Date.now()

    // Trigger AI reply on demand for this conversation
    if (body.generateAiReply === true) {
      const settings = await getSupportSettings()
      const historyRows = (await executeQuery(
        'SELECT sender, content FROM support_messages WHERE conversation_id = ? ORDER BY created_at ASC LIMIT 20',
        [id]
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
          : [],
        orderContext,
      })

      const msgId = generateId('msg')
      await executeQuery(
        `INSERT INTO support_messages (id, conversation_id, sender, content, model, created_at)
         VALUES (?, ?, 'ai', ?, ?, ?)`,
        [msgId, id, aiRes.reply, aiRes.model, now]
      )
      await executeQuery(
        `UPDATE support_conversations
         SET unread_by_admin = 0, last_message_preview = ?, last_message_sender = 'ai',
             last_message_at = ?, updated_at = ?
         WHERE id = ?`,
        [await sanitizePreview(aiRes.reply), now, now, id]
      )

      return NextResponse.json({
        success: true,
        aiOk: aiRes.ok,
        provider: aiRes.provider,
        model: aiRes.model,
        error: aiRes.error,
        message: {
          id: msgId,
          conversation_id: id,
          sender: 'ai',
          content: aiRes.reply,
          model: aiRes.model,
          created_at: now,
        },
      })
    }

    // Manual admin reply
    const content = String(body.content || '').trim().slice(0, 4000)
    if (!content) {
      return NextResponse.json({ error: 'Reply content is required' }, { status: 400 })
    }

    const pauseAi = body.pauseAi !== false
    const nextAiEnabled = pauseAi ? 0 : Number(conv.ai_enabled ?? 1)
    const msgId = generateId('msg')

    await executeQuery(
      `INSERT INTO support_messages (id, conversation_id, sender, content, model, created_at)
       VALUES (?, ?, 'admin', ?, 'human-admin', ?)`,
      [msgId, id, content, now]
    )

    await executeQuery(
      `UPDATE support_conversations
       SET ai_enabled = ?, status = CASE WHEN status = 'waiting_admin' THEN 'open' ELSE status END,
           unread_by_admin = 0, last_message_preview = ?, last_message_sender = 'admin',
           last_message_at = ?, updated_at = ?
       WHERE id = ?`,
      [nextAiEnabled, await sanitizePreview(content), now, now, id]
    )

    return NextResponse.json({
      success: true,
      aiEnabled: nextAiEnabled === 1,
      message: {
        id: msgId,
        conversation_id: id,
        sender: 'admin',
        content,
        model: 'human-admin',
        created_at: now,
      },
    })
  } catch (err: any) {
    console.error('[Admin Support Reply POST]', err)
    return NextResponse.json({ error: err.message || 'Reply failed' }, { status: 500 })
  }
}
