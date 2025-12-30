/**
 * Green Spaces API
 * GET: Urban green space data and recommendations
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const regionId = searchParams.get('regionId')

        const greenSpaces = await prisma.greenSpace.findMany({
            where: regionId ? { regionId: parseInt(regionId) } : {},
            include: {
                region: { select: { id: true, code: true, name: true, latitude: true, longitude: true } }
            },
            orderBy: { date: 'desc' },
            distinct: ['regionId']
        })

        // Calculate recommendations
        const withRecommendations = greenSpaces.map(gs => ({
            ...gs,
            deficitHa: Math.max(0, (gs.totalAreaHa * 0.3) - gs.greenAreaHa),
            deficitPercentage: Math.max(0, 30 - gs.greenPercentage),
            recommendation: gs.greenPercentage < 20
                ? 'Perlu penambahan RTH segera'
                : gs.greenPercentage < 30
                    ? 'Perlu peningkatan RTH'
                    : 'Target RTH tercapai'
        }))

        return NextResponse.json({
            greenSpaces: withRecommendations,
            summary: {
                totalRegions: greenSpaces.length,
                avgGreenPercentage: greenSpaces.reduce((a, b) => a + b.greenPercentage, 0) / greenSpaces.length || 0,
                belowTarget: greenSpaces.filter(g => g.greenPercentage < 30).length,
                totalTrees: greenSpaces.reduce((a, b) => a + b.treeCount, 0),
                totalParkCount: greenSpaces.reduce((a, b) => a + b.parkCount, 0)
            }
        })
    } catch (error) {
        console.error('Green spaces error:', error)
        return NextResponse.json({ error: 'Failed to fetch green spaces' }, { status: 500 })
    }
}
