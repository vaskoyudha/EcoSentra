/**
 * Living Zones API
 * GET: Healthy living zone classification data
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const regionId = searchParams.get('regionId')

        // Get latest zone data per region
        const zones = await prisma.healthyLivingZone.findMany({
            where: regionId ? { regionId: parseInt(regionId) } : {},
            include: {
                region: { select: { id: true, code: true, name: true, latitude: true, longitude: true } }
            },
            orderBy: { date: 'desc' },
            distinct: ['regionId']
        })

        // Group by zone class
        const byClass = {
            sehat: zones.filter(z => z.zoneClass === 'sehat'),
            rawan: zones.filter(z => z.zoneClass === 'rawan'),
            kritis: zones.filter(z => z.zoneClass === 'kritis')
        }

        return NextResponse.json({
            zones,
            byClass,
            summary: {
                total: zones.length,
                sehat: byClass.sehat.length,
                rawan: byClass.rawan.length,
                kritis: byClass.kritis.length,
                avgScore: zones.reduce((a, b) => a + b.overallScore, 0) / zones.length || 0
            }
        })
    } catch (error) {
        console.error('Living zones error:', error)
        return NextResponse.json({ error: 'Failed to fetch zones' }, { status: 500 })
    }
}
