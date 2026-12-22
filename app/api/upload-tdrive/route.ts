export const runtime = 'edge'
import { NextRequest, NextResponse } from 'next/server'
import { isAdminSession } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
    try {
        const isAdmin = await isAdminSession()
        if (!isAdmin) {
            return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 })
        }

        const formData = await request.formData()
        const file = formData.get('file') as File

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 })
        }

        const tDriveApiKey = process.env.TDRIVE_API_KEY
        if (!tDriveApiKey) {
            return NextResponse.json({ error: 'T-Drive API key is not configured on the server' }, { status: 500 })
        }

        // Forward to T-Drive API
        const tDriveFormData = new FormData();
        tDriveFormData.append('file', file);
        tDriveFormData.append('folder', 'grabnext-digital-products');

        const tDriveResponse = await fetch('https://t-drive.pages.dev/api/v1/upload', {
            method: 'POST',
            headers: {
                'x-api-key': tDriveApiKey,
            },
            body: tDriveFormData
        });

        const data = await tDriveResponse.json();

        if (data.success) {
            return NextResponse.json(data.file, { status: 200 })
        } else {
            console.error('[T-Drive Upload Error]', data.error)
            return NextResponse.json({ error: data.error || 'T-Drive upload failed' }, { status: 500 })
        }

    } catch (error: any) {
        console.error('[Upload API Error]', error)
        return NextResponse.json({ error: error.message || 'Upload failed' }, { status: 500 })
    }
}
