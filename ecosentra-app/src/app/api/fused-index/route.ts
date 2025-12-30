import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const regionId = searchParams.get('regionId')

        const where = regionId ? { regionId: parseInt(regionId) } : {}

        // Get latest index for each region
        const latestIndices = await prisma.fusedIndex.findMany({
            where,
            orderBy: { date: 'desc' },
            distinct: ['regionId'],
            include: { region: true },
        })

        const data = latestIndices.map(index => ({
            id: index.id,
            region: {
                id: index.region.id,
                code: index.region.code,
                name: index.region.name,
                latitude: index.region.latitude,
                longitude: index.region.longitude,
            },
            date: index.date.toISOString().split('T')[0],
            airScore: index.airScore,
            wasteScore: index.wasteScore,
            reportScore: index.reportScore,
            overallScore: index.overallScore,
            riskLevel: index.riskLevel,
        }))

        return NextResponse.json(data)
    } catch (error) {
        console.error('Fused index error:', error)
        return NextResponse.json(
            { error: 'Gagal memuat data indeks' },
            { status: 500 }
        )
    }
}
