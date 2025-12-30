import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const idParam = searchParams.get('id')

        if (!idParam) {
            return NextResponse.json(
                { error: 'ID laporan diperlukan' },
                { status: 400 }
            )
        }

        const id = parseInt(idParam)
        if (isNaN(id)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        const report = await prisma.citizenReport.findUnique({
            where: { id },
            include: {
                region: {
                    select: {
                        name: true,
                        code: true,
                    },
                },
            },
        })

        if (!report) {
            return NextResponse.json(
                { error: 'Laporan tidak ditemukan' },
                { status: 404 }
            )
        }

        // Return report without exact coordinates for privacy
        return NextResponse.json({
            id: report.id,
            category: report.category,
            description: report.description,
            photoUrl: report.photoUrl,
            status: report.status,
            region: report.region.name,
            regionCode: report.region.code,
            createdAt: report.createdAt,
            verifiedAt: report.verifiedAt,
        })
    } catch (error) {
        console.error('Report status lookup error:', error)
        return NextResponse.json(
            { error: 'Gagal mengambil status laporan' },
            { status: 500 }
        )
    }
}
