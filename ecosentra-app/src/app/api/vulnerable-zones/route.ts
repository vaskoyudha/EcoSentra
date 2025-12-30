/**
 * Vulnerable Zones API
 * GET: Vulnerable group protection data
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const regionId = searchParams.get('regionId')

        const zones = await prisma.vulnerableZone.findMany({
            where: regionId ? { regionId: parseInt(regionId) } : {},
            include: {
                region: { select: { id: true, code: true, name: true, latitude: true, longitude: true } }
            },
            orderBy: { date: 'desc' },
            distinct: ['regionId']
        })

        const formatted = zones.map(z => ({
            ...z,
            recommendations: JSON.parse(z.recommendations || '[]'),
            totalVulnerable: z.childPopulation + z.elderlyPopulation
        }))

        const byProtection = {
            adequate: formatted.filter(z => z.protectionLevel === 'adequate'),
            needs_improvement: formatted.filter(z => z.protectionLevel === 'needs_improvement'),
            critical: formatted.filter(z => z.protectionLevel === 'critical')
        }

        return NextResponse.json({
            zones: formatted,
            byProtection,
            summary: {
                totalRegions: zones.length,
                totalChildren: zones.reduce((a, b) => a + b.childPopulation, 0),
                totalElderly: zones.reduce((a, b) => a + b.elderlyPopulation, 0),
                criticalZones: byProtection.critical.length,
                avgRiskScore: zones.reduce((a, b) => a + b.riskExposureScore, 0) / zones.length || 0
            }
        })
    } catch (error) {
        console.error('Vulnerable zones error:', error)
        return NextResponse.json({ error: 'Failed to fetch zones' }, { status: 500 })
    }
}
