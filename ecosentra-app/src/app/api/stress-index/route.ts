/**
 * Environmental Stress Index API
 * GET: Environmental stress metrics
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const regionId = searchParams.get('regionId')

        const stressData = await prisma.environmentalStressIndex.findMany({
            where: regionId ? { regionId: parseInt(regionId) } : {},
            include: {
                region: { select: { id: true, code: true, name: true, latitude: true, longitude: true } }
            },
            orderBy: { date: 'desc' },
            distinct: ['regionId']
        })

        // Group by stress level
        const byLevel = {
            rendah: stressData.filter(s => s.stressLevel === 'rendah'),
            sedang: stressData.filter(s => s.stressLevel === 'sedang'),
            tinggi: stressData.filter(s => s.stressLevel === 'tinggi'),
            ekstrem: stressData.filter(s => s.stressLevel === 'ekstrem')
        }

        return NextResponse.json({
            stressData,
            byLevel,
            summary: {
                totalRegions: stressData.length,
                avgStress: stressData.reduce((a, b) => a + b.overallStress, 0) / stressData.length || 0,
                highStressCount: byLevel.tinggi.length + byLevel.ekstrem.length,
                topStressor: getTopStressor(stressData)
            }
        })
    } catch (error) {
        console.error('Stress index error:', error)
        return NextResponse.json({ error: 'Failed to fetch stress data' }, { status: 500 })
    }
}

function getTopStressor(data: { pollutionStress: number; densityStress: number; wasteStress: number; noiseStress: number; heatStress: number }[]) {
    if (data.length === 0) return 'none'

    const avg = {
        pollution: data.reduce((a, b) => a + b.pollutionStress, 0) / data.length,
        density: data.reduce((a, b) => a + b.densityStress, 0) / data.length,
        waste: data.reduce((a, b) => a + b.wasteStress, 0) / data.length,
        noise: data.reduce((a, b) => a + b.noiseStress, 0) / data.length,
        heat: data.reduce((a, b) => a + b.heatStress, 0) / data.length
    }

    const max = Math.max(avg.pollution, avg.density, avg.waste, avg.noise, avg.heat)
    if (max === avg.pollution) return 'Polusi'
    if (max === avg.density) return 'Kepadatan'
    if (max === avg.waste) return 'Sampah'
    if (max === avg.noise) return 'Kebisingan'
    return 'Panas Urban'
}
