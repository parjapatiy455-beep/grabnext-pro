export const runtime = 'edge'
import { NextRequest, NextResponse } from 'next/server'
import { isAdminSession } from '@/lib/admin-auth'
import { cleanupOldResolvedChats } from '@/lib/support-chat'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const isAdmin = await isAdminSession()
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }
    const body = await request.json().catch(() => ({}))
    const days = Number(body.retentionDays) || 30
    const result = await cleanupOldResolvedChats(days)
    return NextResponse.json({
      success: true,
      retentionDays: Math.min(Math.max(Math.round(days), 7), 365),
      ...result,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Cleanup failed' }, { status: 500 })
  }
}
