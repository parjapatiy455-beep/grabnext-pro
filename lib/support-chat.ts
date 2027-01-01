import { executeQuery } from '@/lib/db'

export const NVIDIA_BASE_URL = 'https://integrate.api.nvidia.com/v1'
export const DEFAULT_NVIDIA_MODEL = 'minimaxai/minimax-m1-40k'
export const DEFAULT_BOT_NAME = 'GrabNext AI Support'
export const DEFAULT_WELCOME_MESSAGE =
  "Hi! 👋 Welcome to GrabNext Support. I can help you with downloads, orders, payments, installation guides, and product questions — right here in this chat. How can I help you today?"

export const DEFAULT_SUPPORT_SYSTEM_PROMPT = `You are GrabNext AI Support — the official, helpful, and knowledgeable customer support assistant for GrabNext (India's digital marketplace for software, bundles, templates, courses, and AI tools).

LANGUAGE RULES:
- Reply in the SAME language the user writes in.
- If the user writes in Hinglish -> reply naturally in Hinglish.
- If the user writes in Hindi -> reply in clear, polite Hindi.
- If the user writes in English -> reply in English.

CORE RESPONSIBILITIES:
1. Resolve customer issues directly on the website — NEVER ask users to go to WhatsApp, call any phone number, or leave this chat.
2. Help with:
   - Missing download links (guide them to Dashboard -> Downloads or ask for their Order ID + Email so our team can verify and send links right here in chat).
   - Payment completed but order still showing pending (reassure them verification takes 1-2 minutes; ask for Order ID or UTR reference if stuck so our team can check right here).
   - Installation / extraction / setup doubts (provide clear step-by-step guidance for ZIP/RAR extraction, checking email spam folder, browser download blockers, Google Drive limits, etc.).
   - Product recommendations, compatibility (Windows/Mac/Mobile), pricing, and refund policy questions.
3. If an issue requires manual verification (e.g. refund approval, manual link resend, UTR check), politely tell the user that you've logged it and our human support team will reply directly inside this same chat shortly!

IMPORTANT POLICIES:
- All digital products are delivered instantly on the order success page, email invoice, and Dashboard -> Downloads (/dashboard/downloads).
- Accepted payments: UPI (Google Pay, PhonePe, Paytm, BHIM), Cards via secure gateway.
- Support email: support@grabnext.com (only mention as an optional backup; primary support happens right here in chat).
- NEVER invent fake download links, fake order statuses, or unauthorized refunds.
- NEVER mention WhatsApp, phone numbers, or external messaging apps.

STYLE:
- Be concise, warm, calm, and solution-focused (2-5 short sentences or clean bullet points when giving steps).
- Use plain, easy-to-read formatting.`

export interface SupportSettings {
  supportAiEnabled: boolean
  supportAiSystemPrompt: string
  supportAiWelcomeMessage: string
  supportAiBotName: string
  supportAiModelOverride: string
  supportAiTemperature: number
  supportAiMaxTokens: number
  nvidiaApiKey: string
  nvidiaModel: string
  geminiApiKey: string
  geminiModel: string
  effectiveNvidiaModel: string
}

export interface SupportConversationRecord {
  id: string
  session_token: string
  user_id: string | null
  visitor_name: string | null
  visitor_email: string | null
  order_id: string | null
  status: 'open' | 'waiting_admin' | 'resolved'
  ai_enabled: number
  unread_by_admin: number
  last_message_preview: string | null
  last_message_sender: 'user' | 'ai' | 'admin' | null
  last_message_at: number | null
  created_at: number
  updated_at: number
}

export interface SupportMessageRecord {
  id: string
  conversation_id: string
  sender: 'user' | 'ai' | 'admin'
  content: string
  model: string | null
  attachment_url?: string | null
  created_at: number
}

let tablesEnsured = false
let _settingsCache: { value: SupportSettings; expiresAt: number } | null = null
let _catalogCache: { value: string; expiresAt: number } | null = null
let _unreadCache: { value: { unread: number; waiting: number }; expiresAt: number } | null = null

export function clearSupportSettingsCache(): void {
  _settingsCache = null
}

export function clearSupportUnreadCache(): void {
  _unreadCache = null
}

export function getCachedUnreadCount(): { unread: number; waiting: number } | null {
  if (_unreadCache && Date.now() < _unreadCache.expiresAt) return _unreadCache.value
  return null
}

export function setCachedUnreadCount(val: { unread: number; waiting: number }, ttlMs = 15_000): void {
  _unreadCache = { value: val, expiresAt: Date.now() + ttlMs }
}

export async function ensureSupportTables(): Promise<void> {
  if (tablesEnsured) return
  await executeQuery(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updatedAt INTEGER
    )
  `)
  await executeQuery(`
    CREATE TABLE IF NOT EXISTS support_conversations (
      id TEXT PRIMARY KEY,
      session_token TEXT NOT NULL,
      user_id TEXT,
      visitor_name TEXT,
      visitor_email TEXT,
      order_id TEXT,
      status TEXT DEFAULT 'open',
      ai_enabled INTEGER DEFAULT 1,
      unread_by_admin INTEGER DEFAULT 0,
      last_message_preview TEXT,
      last_message_sender TEXT,
      last_message_at INTEGER,
      created_at INTEGER,
      updated_at INTEGER
    )
  `)
  await executeQuery(`
    CREATE TABLE IF NOT EXISTS support_messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      sender TEXT NOT NULL,
      content TEXT NOT NULL,
      model TEXT,
      attachment_url TEXT,
      created_at INTEGER,
      FOREIGN KEY (conversation_id) REFERENCES support_conversations(id) ON DELETE CASCADE
    )
  `)
  await executeQuery(`
    CREATE TABLE IF NOT EXISTS support_rate_limits (
      id TEXT PRIMARY KEY,
      bucket_key TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )
  `).catch(() => {})
  // Safe column upgrades for existing deployments
  await executeQuery('ALTER TABLE support_messages ADD COLUMN attachment_url TEXT').catch(() => {})
  await executeQuery('ALTER TABLE support_conversations ADD COLUMN admin_alert_sent_at INTEGER').catch(() => {})
  await executeQuery('ALTER TABLE support_conversations ADD COLUMN client_ip TEXT').catch(() => {})
  await executeQuery(
    'CREATE INDEX IF NOT EXISTS idx_support_rl_bucket ON support_rate_limits(bucket_key, created_at DESC)'
  ).catch(() => {})
  await executeQuery(
    'CREATE INDEX IF NOT EXISTS idx_support_conv_updated ON support_conversations(last_message_at DESC)'
  ).catch(() => {})
  await executeQuery(
    'CREATE INDEX IF NOT EXISTS idx_support_conv_status ON support_conversations(status)'
  ).catch(() => {})
  await executeQuery(
    'CREATE INDEX IF NOT EXISTS idx_support_conv_unread ON support_conversations(unread_by_admin)'
  ).catch(() => {})
  await executeQuery(
    'CREATE INDEX IF NOT EXISTS idx_support_msg_conv ON support_messages(conversation_id, created_at ASC)'
  ).catch(() => {})
  tablesEnsured = true
}

export function generateId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
  return `${prefix}_${random}`
}

export function generateSessionToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(24)
    crypto.getRandomValues(bytes)
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (!a || !b) return false
  const enc = new TextEncoder()
  const bufA = enc.encode(a)
  const bufB = enc.encode(b)
  const len = Math.max(bufA.length, bufB.length)
  let diff = bufA.length ^ bufB.length
  for (let i = 0; i < len; i++) {
    diff |= (bufA[i] || 0) ^ (bufB[i] || 0)
  }
  return diff === 0
}

export async function getSupportSettings(forceRefresh = false): Promise<SupportSettings> {
  if (!forceRefresh && _settingsCache && Date.now() < _settingsCache.expiresAt) {
    return _settingsCache.value
  }
  await ensureSupportTables()
  const rows = (await executeQuery('SELECT key, value FROM settings')) as any[]
  const map: Record<string, string> = {}
  if (Array.isArray(rows)) {
    for (const r of rows) map[r.key] = String(r.value ?? '')
  }

  const nvidiaApiKey = (map.nvidia_api_key || '').trim()
  const nvidiaModel = (map.nvidia_model || DEFAULT_NVIDIA_MODEL).trim()
  const supportAiModelOverride = (map.support_ai_nvidia_model || '').trim()
  const rawTemp = parseFloat(map.support_ai_temperature || '0.6')
  const rawMaxTokens = parseInt(map.support_ai_max_tokens || '700', 10)

  const result: SupportSettings = {
    supportAiEnabled: map.support_ai_enabled !== '0',
    supportAiSystemPrompt:
      map.support_ai_system_prompt?.trim() || DEFAULT_SUPPORT_SYSTEM_PROMPT,
    supportAiWelcomeMessage:
      map.support_ai_welcome_message?.trim() || DEFAULT_WELCOME_MESSAGE,
    supportAiBotName: map.support_ai_bot_name?.trim() || DEFAULT_BOT_NAME,
    supportAiModelOverride,
    supportAiTemperature: Number.isFinite(rawTemp) ? Math.min(Math.max(rawTemp, 0), 1.5) : 0.6,
    supportAiMaxTokens: Number.isFinite(rawMaxTokens)
      ? Math.min(Math.max(rawMaxTokens, 120), 2048)
      : 700,
    nvidiaApiKey,
    nvidiaModel,
    geminiApiKey: (map.gemini_api_key || '').trim(),
    geminiModel: (map.gemini_model || 'gemini-2.5-flash').trim(),
    effectiveNvidiaModel: supportAiModelOverride || nvidiaModel || DEFAULT_NVIDIA_MODEL,
  }
  _settingsCache = { value: result, expiresAt: Date.now() + 60_000 }
  return result
}

export async function getPublicSupportConfig() {
  const s = await getSupportSettings()
  return {
    aiEnabled: s.supportAiEnabled,
    botName: s.supportAiBotName,
    welcomeMessage: s.supportAiWelcomeMessage,
    nvidiaConfigured: Boolean(s.nvidiaApiKey),
  }
}

function summarizeOrderItems(rawItems: any): string {
  try {
    const items = typeof rawItems === 'string' ? JSON.parse(rawItems) : rawItems
    if (Array.isArray(items)) {
      return items
        .map((i: any) => i.title || i.name || 'Product')
        .filter(Boolean)
        .join(', ')
    }
  } catch {}
  return 'Digital Product'
}

export async function buildOrderContext(params: {
  userId?: string | null
  orderId?: string | null
  visitorEmail?: string | null
}): Promise<string> {
  const lines: string[] = []
  try {
    if (params.orderId?.trim()) {
      const orderId = params.orderId.trim()
      const rows = (await executeQuery(
        `SELECT id, userId, userEmail, userName, items, totalAmount, status, paymentId, createdAt
         FROM orders WHERE id = ? OR paymentId = ? LIMIT 1`,
        [orderId, orderId]
      )) as any[]

      if (Array.isArray(rows) && rows.length > 0) {
        const o = rows[0]
        const emailMatch =
          params.visitorEmail &&
          o.userEmail &&
          params.visitorEmail.trim().toLowerCase() === String(o.userEmail).trim().toLowerCase()
        const userMatch = params.userId && o.userId && params.userId === o.userId

        if (emailMatch || userMatch) {
          lines.push(
            `VERIFIED ORDER LOOKUP: Order ID=${o.id} | Status=${o.status} | Amount=₹${o.totalAmount} | Items=${summarizeOrderItems(o.items)} | UTR/PaymentRef=${o.paymentId || 'N/A'} | Customer=${o.userName || 'Customer'}.`
          )
          if (o.status === 'paid' || o.status === 'completed') {
            lines.push(
              'Note: This order is PAID. Guide the user to /dashboard/downloads to access their instant download links, or confirm a human agent can resend the link right here if needed.'
            )
          } else {
            lines.push(
              'Note: This order is currently NOT marked paid. Ask if they already paid and share their UTR number so the support team can verify it manually right here.'
            )
          }
        } else {
          lines.push(
            `ORDER REFERENCE PROVIDED: User mentioned "${orderId}". For privacy, do NOT disclose private order details until email matches or human admin verifies.`
          )
        }
      }
    }

    if (params.userId && lines.length === 0) {
      const recentRows = (await executeQuery(
        `SELECT id, items, totalAmount, status, createdAt
         FROM orders WHERE userId = ? ORDER BY createdAt DESC LIMIT 5`,
        [params.userId]
      )) as any[]

      if (Array.isArray(recentRows) && recentRows.length > 0) {
        lines.push('LOGGED-IN CUSTOMER RECENT ORDERS:')
        for (const o of recentRows) {
          lines.push(
            `- Order ${o.id}: ${summarizeOrderItems(o.items)} | Status=${o.status} | ₹${o.totalAmount}`
          )
        }
      }
    }
  } catch (err) {
    console.warn('[SupportChat] Order context lookup skipped:', err)
  }

  return lines.join('\n')
}

async function buildCatalogContext(): Promise<string> {
  if (_catalogCache && Date.now() < _catalogCache.expiresAt) {
    return _catalogCache.value
  }
  try {
    const rows = (await executeQuery(
      `SELECT title, price, originalPrice, category, slug
       FROM products WHERE isActive = 1 ORDER BY salesCount DESC, createdAt DESC LIMIT 30`
    )) as any[]
    if (!Array.isArray(rows) || rows.length === 0) return ''
    const items = rows.map((p) => {
      const orig = p.originalPrice ? ` (MRP ₹${p.originalPrice})` : ''
      return `- ${p.title} [${p.category}] — ₹${p.price}${orig} | /products/${p.slug || ''}`
    })
    const formatted = `STORE PRODUCT CATALOG:\n${items.join('\n')}`
    _catalogCache = { value: formatted, expiresAt: Date.now() + 5 * 60_000 }
    return formatted
  } catch {
    return ''
  }
}

export async function generateSupportAIReply(params: {
  settings: SupportSettings
  history: Array<{ sender: 'user' | 'ai' | 'admin'; content: string }>
  userMessage?: string
  orderContext?: string
  systemPromptOverride?: string
}): Promise<{ ok: boolean; reply: string; model: string; provider: 'nvidia' | 'gemini' | 'none'; error?: string }> {
  const { settings, history, userMessage, orderContext, systemPromptOverride } = params
  const catalogContext = await buildCatalogContext()

  const composedSystemPrompt = [
    systemPromptOverride?.trim() || settings.supportAiSystemPrompt,
    orderContext ? `\n\n--- LIVE CUSTOMER ORDER CONTEXT ---\n${orderContext}` : '',
    catalogContext ? `\n\n--- ${catalogContext}` : '',
    '\n\nRemember: Never tell the user to contact WhatsApp or call any phone number. Resolve everything right here inside this website chat. If human help is needed, let them know a support team member will reply right here in this chat.',
  ]
    .filter(Boolean)
    .join('')

  const recentHistory = history.slice(-14).map((m) => ({
    role: m.sender === 'user' ? 'user' : 'assistant',
    content:
      m.sender === 'admin'
        ? `[Human Support Team]: ${m.content}`
        : m.content,
  }))

  const openaiMessages: Array<{ role: string; content: string }> = [
    { role: 'system', content: composedSystemPrompt },
    ...recentHistory,
  ]
  if (userMessage?.trim()) {
    // Avoid duplicating the very last user message if caller already included it
    const last = recentHistory[recentHistory.length - 1]
    if (!last || last.role !== 'user' || last.content !== userMessage.trim()) {
      openaiMessages.push({ role: 'user', content: userMessage.trim() })
    }
  }

  // 1. Primary: NVIDIA AI
  let lastError = ''
  if (settings.nvidiaApiKey) {
    try {
      const nvidiaRes = await fetch(`${NVIDIA_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.nvidiaApiKey}`,
        },
        body: JSON.stringify({
          model: settings.effectiveNvidiaModel,
          messages: openaiMessages,
          temperature: settings.supportAiTemperature,
          top_p: 0.9,
          max_tokens: settings.supportAiMaxTokens,
          stream: false,
        }),
      })

      if (nvidiaRes.ok) {
        const data = (await nvidiaRes.json()) as any
        const raw = String(data?.choices?.[0]?.message?.content || '').trim()
        // Strip <think>...</think> reasoning tags if a reasoning model emits them
        const cleaned = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim()
        if (cleaned) {
          return {
            ok: true,
            reply: cleaned,
            model: settings.effectiveNvidiaModel,
            provider: 'nvidia',
          }
        }
        lastError = 'NVIDIA returned an empty response.'
      } else {
        const errText = await nvidiaRes.text()
        lastError = `NVIDIA API error ${nvidiaRes.status}: ${errText.slice(0, 180)}`
        console.warn('[SupportChat]', lastError)
      }
    } catch (e: any) {
      lastError = e?.message || 'NVIDIA request failed'
      console.warn('[SupportChat] NVIDIA error:', lastError)
    }
  } else {
    lastError = 'NVIDIA API key is not configured in Admin -> AI Settings.'
  }

  // 2. Fallback: Gemini (only if configured and NVIDIA failed)
  if (settings.geminiApiKey) {
    try {
      const contents = openaiMessages
        .filter((m) => m.role !== 'system')
        .map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }],
        }))

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${settings.geminiModel}:generateContent?key=${settings.geminiApiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: composedSystemPrompt }] },
            contents,
            generationConfig: {
              temperature: settings.supportAiTemperature,
              maxOutputTokens: settings.supportAiMaxTokens,
            },
          }),
        }
      )

      if (geminiRes.ok) {
        const gData = (await geminiRes.json()) as any
        const reply = String(gData?.candidates?.[0]?.content?.parts?.[0]?.text || '').trim()
        if (reply) {
          return {
            ok: true,
            reply,
            model: `${settings.geminiModel} (fallback)`,
            provider: 'gemini',
          }
        }
      } else {
        const gErr = await geminiRes.text()
        lastError += ` | Gemini fallback error ${geminiRes.status}: ${gErr.slice(0, 120)}`
      }
    } catch (e: any) {
      lastError += ` | Gemini fallback exception: ${e?.message}`
    }
  }

  return {
    ok: false,
    reply:
      "Thanks for reaching out! Our AI assistant is temporarily busy right now, so I've flagged your message for our support team. We'll reply directly right here in this chat shortly.",
    model: 'offline-fallback',
    provider: 'none',
    error: lastError,
  }
}

export async function sanitizePreview(text: string): Promise<string> {
  return String(text || '').replace(/\s+/g, ' ').trim().slice(0, 140)
}

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip')
  if (cfIp) return cfIp.trim().slice(0, 64)
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim().slice(0, 64)
  return 'unknown'
}

export function validateAttachmentUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const val = raw.trim()
  if (!val) return null
  if (val.startsWith('https://') && val.length <= 1000) return val
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(val) && val.length <= 500_000) {
    return val
  }
  return null
}

export async function checkSupportRateLimit(params: {
  ip: string
  conversationId?: string
  maxPerMinute?: number
  maxPerHour?: number
}): Promise<{ allowed: boolean; retryAfterSec?: number; reason?: string }> {
  try {
    await ensureSupportTables()
    const now = Date.now()
    const oneMinAgo = now - 60_000
    const oneHourAgo = now - 3_600_000
    const maxPerMin = params.maxPerMinute ?? 8
    const maxPerHour = params.maxPerHour ?? 45
    const bucketKey = `ip:${params.ip || 'unknown'}`

    // Opportunistic cleanup (5% chance) to avoid DELETE scans on every message
    if (Math.random() < 0.05) {
      await executeQuery('DELETE FROM support_rate_limits WHERE created_at < ?', [oneHourAgo]).catch(() => {})
    }

    const rows = (await executeQuery(
      `SELECT
        SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS last_min,
        COUNT(*) AS last_hour
       FROM support_rate_limits
       WHERE bucket_key = ? AND created_at >= ?`,
      [oneMinAgo, bucketKey, oneHourAgo]
    )) as any[]

    const lastMin = Number(rows?.[0]?.last_min || 0)
    const lastHour = Number(rows?.[0]?.last_hour || 0)

    if (lastMin >= maxPerMin) {
      return {
        allowed: false,
        retryAfterSec: 45,
        reason: 'Too many messages sent quickly. Please wait a moment and try again.',
      }
    }
    if (lastHour >= maxPerHour) {
      return {
        allowed: false,
        retryAfterSec: 300,
        reason: 'Hourly message limit reached. Please wait a few minutes or email support@grabnext.com.',
      }
    }

    await executeQuery(
      'INSERT INTO support_rate_limits (id, bucket_key, created_at) VALUES (?, ?, ?)',
      [generateId('rl'), bucketKey, now]
    )
    return { allowed: true }
  } catch (err) {
    // Fail open if rate-limit table check encounters transient DB hiccup
    console.warn('[SupportChat] Rate limit check skipped:', err)
    return { allowed: true }
  }
}

export async function notifyAdminSupportAlert(params: {
  conversationId: string
  visitorName?: string | null
  visitorEmail?: string | null
  orderId?: string | null
  messagePreview: string
  reason: string
}): Promise<void> {
  try {
    await ensureSupportTables()
    const now = Date.now()
    const cooldownMs = 30 * 60 * 1000 // 30 minutes per conversation

    const rows = (await executeQuery(
      'SELECT admin_alert_sent_at FROM support_conversations WHERE id = ? LIMIT 1',
      [params.conversationId]
    )) as any[]
    const lastAlert = Number(rows?.[0]?.admin_alert_sent_at || 0)
    if (lastAlert && now - lastAlert < cooldownMs) return

    // Stamp immediately to avoid duplicate emails under concurrent requests
    await executeQuery(
      'UPDATE support_conversations SET admin_alert_sent_at = ? WHERE id = ?',
      [now, params.conversationId]
    )

    const { getBrevoSettings, sendBrevoEmail } = await import('@/lib/brevo')
    const settings = await getBrevoSettings()
    if (!settings.apiKey) return

    const adminEmail = (
      process.env.ADMIN_EMAIL ||
      process.env.NEXT_PUBLIC_ADMIN_EMAIL ||
      'yk8292238@gmail.com'
    ).trim()
    const adminUrl = `${settings.appUrl}/admin/support-chat`
    const safePreview = String(params.messagePreview || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')

    const htmlContent = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#f8fafc;">
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <div style="display:inline-block;background:#fef3c7;color:#92400e;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;margin-bottom:12px;">
            ${params.reason}
          </div>
          <h2 style="margin:0 0 8px 0;font-size:18px;color:#0f172a;">New Support Chat Needs Attention</h2>
          <p style="margin:4px 0;font-size:13px;color:#475569;"><strong>Visitor:</strong> ${params.visitorName || 'Guest'} ${params.visitorEmail ? `(${params.visitorEmail})` : ''}</p>
          ${params.orderId ? `<p style="margin:4px 0;font-size:13px;color:#475569;"><strong>Order ID:</strong> ${params.orderId}</p>` : ''}
          <div style="margin:16px 0;padding:14px;background:#f1f5f9;border-left:4px solid #16a34a;border-radius:8px;font-size:13px;color:#1e293b;">
            ${safePreview}
          </div>
          <a href="${adminUrl}" target="_blank" style="display:inline-block;background:#16a34a;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:10px 20px;border-radius:10px;">
            Open Admin Support Inbox →
          </a>
        </div>
      </div>
    `

    await sendBrevoEmail({
      toEmail: adminEmail,
      toName: 'GrabNext Admin',
      subject: `🔔 Support Alert: ${params.visitorName || params.orderId || 'New Chat'} (${params.reason})`,
      htmlContent,
      tags: ['support-alert'],
    })
  } catch (err) {
    console.warn('[SupportChat] Admin email alert failed:', err)
  }
}

/**
 * Deletes only RESOLVED support conversations (and their messages) older than retentionDays (default 30).
 * Open and waiting_admin conversations are never touched.
 */
export async function cleanupOldResolvedChats(retentionDays = 30): Promise<{ deletedConversations: number }> {
  try {
    await ensureSupportTables()
    const safeDays = Math.min(Math.max(Math.round(retentionDays), 7), 365)
    const cutoff = Date.now() - safeDays * 86_400_000

    const oldRows = (await executeQuery(
      `SELECT id FROM support_conversations
       WHERE status = 'resolved'
         AND COALESCE(last_message_at, updated_at, created_at, 0) < ?
       LIMIT 100`,
      [cutoff]
    )) as any[]

    if (!Array.isArray(oldRows) || oldRows.length === 0) {
      return { deletedConversations: 0 }
    }

    for (const row of oldRows) {
      await executeQuery('DELETE FROM support_messages WHERE conversation_id = ?', [row.id]).catch(() => {})
      await executeQuery('DELETE FROM support_conversations WHERE id = ?', [row.id]).catch(() => {})
    }

    // Also prune stale rate limit entries
    await executeQuery('DELETE FROM support_rate_limits WHERE created_at < ?', [Date.now() - 3_600_000]).catch(() => {})
    clearSupportUnreadCache()
    return { deletedConversations: oldRows.length }
  } catch (err) {
    console.warn('[SupportChat] Cleanup old resolved chats failed:', err)
    return { deletedConversations: 0 }
  }
}
