import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '20')
        const status = searchParams.get('status')
        const regionId = searchParams.get('regionId')
        const category = searchParams.get('category')

        const where = {
            ...(status && { status }),
            ...(regionId && { regionId: parseInt(regionId) }),
            ...(category && { category }),
        }

        const [reports, total] = await Promise.all([
            prisma.citizenReport.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
                include: { region: true },
            }),
            prisma.citizenReport.count({ where }),
        ])

        return NextResponse.json({
            reports,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        })
    } catch (error) {
        console.error('Reports GET error:', error)
        return NextResponse.json(
            { error: 'Gagal memuat laporan' },
            { status: 500 }
        )
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { regionId, category, description, latitude, longitude, photoUrl } = body

        // Validation
        if (!regionId || !category || !description || !latitude || !longitude) {
            return NextResponse.json(
                { error: 'Data tidak lengkap' },
                { status: 400 }
            )
        }

        // Check if region exists
        const region = await prisma.region.findUnique({ where: { id: regionId } })
        if (!region) {
            return NextResponse.json(
                { error: 'Wilayah tidak ditemukan' },
                { status: 404 }
            )
        }

        const report = await prisma.citizenReport.create({
            data: {
                regionId,
                category,
                description,
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude),
                photoUrl: photoUrl || null,
                status: 'pending', // Always pending for moderation
            },
        })

        return NextResponse.json({
            id: report.id,
            status: report.status,
            message: 'Laporan berhasil dikirim dan akan diverifikasi',
        })
    } catch (error) {
        console.error('Reports POST error:', error)
        return NextResponse.json(
            { error: 'Gagal mengirim laporan' },
            { status: 500 }
        )
    }
}
