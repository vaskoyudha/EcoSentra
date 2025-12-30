import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

// Max file size: 5MB
const MAX_FILE_SIZE = 5 * 1024 * 1024

// Allowed MIME types
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData()
        const file = formData.get('file') as File | null

        if (!file) {
            return NextResponse.json(
                { error: 'Tidak ada file yang diunggah' },
                { status: 400 }
            )
        }

        // Validate file type
        if (!ALLOWED_TYPES.includes(file.type)) {
            return NextResponse.json(
                { error: 'Tipe file tidak didukung. Gunakan JPG, PNG, atau WebP' },
                { status: 400 }
            )
        }

        // Validate file size
        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                { error: 'Ukuran file melebihi batas 5MB' },
                { status: 400 }
            )
        }

        // Create uploads directory if not exists
        const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'reports')
        await mkdir(uploadsDir, { recursive: true })

        // Generate unique filename
        const timestamp = Date.now()
        const randomSuffix = Math.random().toString(36).substring(2, 8)
        const ext = file.name.split('.').pop() || 'jpg'
        const filename = `report_${timestamp}_${randomSuffix}.${ext}`

        // Convert file to buffer and save
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)
        const filepath = path.join(uploadsDir, filename)

        await writeFile(filepath, buffer)

        // Return the URL path (relative to public)
        const photoUrl = `/uploads/reports/${filename}`

        return NextResponse.json({
            success: true,
            photoUrl,
            filename,
            message: 'File berhasil diunggah',
        })
    } catch (error) {
        console.error('Upload error:', error)
        return NextResponse.json(
            { error: 'Gagal mengunggah file' },
            { status: 500 }
        )
    }
}
