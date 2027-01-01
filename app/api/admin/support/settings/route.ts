export const runtime = 'edge'
import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/db'
import { isAdminSession } from '@/lib/admin-auth'
import {
  DEFAULT_SUPPORT_SYSTEM_PROMPT,
  DEFAULT_WELCOME_MESSAGE,
  DEFAULT_BOT_NAME,
  getSupportSettings,
  generateSupportAIReply,
  ensureSupportTables,
  clearSupportSettingsCache,
} from '@/lib/support-chat'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const isAdmin = await isAdminSession()
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const s = await getSupportSettings()
    return NextResponse.json(
      {
        support_ai_enabled: s.supportAiEnabled,
        support_ai_system_prompt: s.supportAiSystemPrompt,
        support_ai_welcome_message: s.supportAiWelcomeMessage,
        support_ai_bot_name: s.supportAiBotName,
        support_ai_nvidia_model: s.supportAiModelOverride,
        support_ai_temperature: s.supportAiTemperature,
        support_ai_max_tokens: s.supportAiMaxTokens,
        nvidia_api_key_configured: Boolean(s.nvidiaApiKey),
        nvidia_default_model: s.nvidiaModel,
        effective_nvidia_model: s.effectiveNvidiaModel,
        gemini_fallback_configured: Boolean(s.geminiApiKey),
        default_system_prompt: DEFAULT_SUPPORT_SYSTEM_PROMPT,
        default_welcome_message: DEFAULT_WELCOME_MESSAGE,
        default_bot_name: DEFAULT_BOT_NAME,
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err: any) {
    console.error('[Admin Support Settings GET]', err)
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const isAdmin = await isAdminSession()
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    await ensureSupportTables()
    const body = await request.json().catch(() => ({}))

    // Test sandbox mode
    if (body.mode === 'test') {
      const current = await getSupportSettings()
      const testSettings = {
        ...current,
        supportAiModelOverride: String(body.support_ai_nvidia_model ?? current.supportAiModelOverride).trim(),
        effectiveNvidiaModel:
          String(body.support_ai_nvidia_model || '').trim() ||
          current.nvidiaModel,
        supportAiTemperature: Number.isFinite(Number(body.support_ai_temperature))
          ? Math.min(Math.max(Number(body.support_ai_temperature), 0), 1.5)
          : current.supportAiTemperature,
        supportAiMaxTokens: Number.isFinite(Number(body.support_ai_max_tokens))
          ? Math.min(Math.max(Number(body.support_ai_max_tokens), 120), 2048)
          : current.supportAiMaxTokens,
      }

      const testMessage = String(body.testMessage || 'Mera payment ho gaya but download link nahi mila').trim()
      const res = await generateSupportAIReply({
        settings: testSettings,
        history: [],
        userMessage: testMessage,
        systemPromptOverride: String(body.support_ai_system_prompt || '').trim() || undefined,
      })

      return NextResponse.json({
        ok: res.ok,
        reply: res.reply,
        model: res.model,
        provider: res.provider,
        error: res.error,
      })
    }

    const now = Date.now()
    const entries: Array<[string, string]> = [
      ['support_ai_enabled', body.support_ai_enabled === false ? '0' : '1'],
      ['support_ai_bot_name', String(body.support_ai_bot_name || DEFAULT_BOT_NAME).trim().slice(0, 60)],
      [
        'support_ai_welcome_message',
        String(body.support_ai_welcome_message || DEFAULT_WELCOME_MESSAGE).trim().slice(0, 1000),
      ],
      [
        'support_ai_system_prompt',
        String(body.support_ai_system_prompt || DEFAULT_SUPPORT_SYSTEM_PROMPT).trim().slice(0, 12000),
      ],
      ['support_ai_nvidia_model', String(body.support_ai_nvidia_model || '').trim().slice(0, 120)],
      [
        'support_ai_temperature',
        String(
          Number.isFinite(Number(body.support_ai_temperature))
            ? Math.min(Math.max(Number(body.support_ai_temperature), 0), 1.5)
            : 0.6
        ),
      ],
      [
        'support_ai_max_tokens',
        String(
          Number.isFinite(Number(body.support_ai_max_tokens))
            ? Math.min(Math.max(Math.round(Number(body.support_ai_max_tokens)), 120), 2048)
            : 700
        ),
      ],
    ]

    for (const [key, value] of entries) {
      await executeQuery(
        'INSERT INTO settings (key, value, updatedAt) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updatedAt = excluded.updatedAt',
        [key, value, now]
      )
    }
    clearSupportSettingsCache()

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('[Admin Support Settings POST]', err)
    return NextResponse.json({ error: err.message || 'Save failed' }, { status: 500 })
  }
}
