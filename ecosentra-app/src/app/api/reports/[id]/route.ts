import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const reportId = parseInt(id)
        const body = await request.json()
        const { status } = body

        if (!['approved', 'rejected'].includes(status)) {
            return NextResponse.json(
                { error: 'Status tidak valid' },
                { status: 400 }
            )
        }

        const report = await prisma.citizenReport.update({
            where: { id: reportId },
            data: {
                status,
                verifiedAt: new Date(),
                // verifiedById would be set from session in real app
            },
        })

        return NextResponse.json({
            id: report.id,
            status: report.status,
            message: `Laporan berhasil ${status === 'approved' ? 'disetujui' : 'ditolak'}`,
        })
    } catch (error) {
        console.error('Report PATCH error:', error)
        return NextResponse.json(
            { error: 'Gagal memperbarui laporan' },
            { status: 500 }
        )
    }
}
