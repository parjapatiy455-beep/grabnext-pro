export const runtime = 'edge'
import { NextRequest, NextResponse } from 'next/server'
import { put } from '@vercel/blob'
import { checkSupportRateLimit, getClientIp } from '@/lib/support-chat'

export const dynamic = 'force-dynamic'

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request)
    const rl = await checkSupportRateLimit({ ip, maxPerMinute: 6, maxPerHour: 20 })
    if (!rl.allowed) {
      return NextResponse.json({ error: rl.reason }, { status: 429 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Only JPG, PNG, or WebP screenshots are allowed.' },
        { status: 400 }
      )
    }

    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Image is too large (max 4MB).' },
        { status: 400 }
      )
    }

    // Try Vercel Blob first if token exists
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_').slice(0, 60)
      const filename = `support/${Date.now()}-${safeName}`
      const blob = await put(filename, file, { access: 'public' })
      if (blob?.url) {
        return NextResponse.json({ url: blob.url, storage: 'blob' })
      }
    } catch (blobErr) {
      console.warn('[Support Upload] Blob unavailable, checking inline fallback:', blobErr)
    }

    // Compact inline fallback (works even without BLOB_READ_WRITE_TOKEN)
    if (file.size <= 350 * 1024) {
      const buf = await file.arrayBuffer()
      const base64 = arrayBufferToBase64(buf)
      return NextResponse.json({
        url: `data:${file.type};base64,${base64}`,
        storage: 'inline',
      })
    }

    return NextResponse.json(
      { error: 'Screenshot could not be compressed enough for upload. Please try a smaller image.' },
      { status: 413 }
    )
  } catch (err: any) {
    console.error('[Support Upload Error]', err)
    return NextResponse.json({ error: err.message || 'Upload failed' }, { status: 500 })
  }
}
