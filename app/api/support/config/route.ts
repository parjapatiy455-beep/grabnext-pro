export const runtime = 'edge'
import { NextResponse } from 'next/server'
import { getPublicSupportConfig } from '@/lib/support-chat'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const config = await getPublicSupportConfig()
    return NextResponse.json(config, {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch (err: any) {
    console.error('[Support Config GET]', err)
    return NextResponse.json(
      {
        aiEnabled: true,
        botName: 'GrabNext AI Support',
        welcomeMessage:
          "Hi! 👋 Welcome to GrabNext Support. Ask me about your order, downloads, or installation — I'm here to help!",
        nvidiaConfigured: false,
      },
      { status: 200 }
    )
  }
}
