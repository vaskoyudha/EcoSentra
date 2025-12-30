import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET() {
    try {
        const regions = await prisma.region.findMany({
            orderBy: { name: 'asc' },
        })

        return NextResponse.json(regions)
    } catch (error) {
        console.error('Regions error:', error)
        return NextResponse.json(
            { error: 'Gagal memuat data wilayah' },
            { status: 500 }
        )
    }
}
