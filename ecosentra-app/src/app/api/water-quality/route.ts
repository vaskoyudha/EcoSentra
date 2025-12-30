/**
 * Water Quality API
 * GET: Fetch water safety monitoring data
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const regionId = searchParams.get('regionId')
        const days = parseInt(searchParams.get('days') || '30')

        const startDate = new Date()
        startDate.setDate(startDate.getDate() - days)

        const where: Record<string, unknown> = { date: { gte: startDate } }
        if (regionId) where.regionId = parseInt(regionId)

        const waterData = await prisma.waterQuality.findMany({
            where,
            include: {
                region: { select: { id: true, code: true, name: true, latitude: true, longitude: true } }
            },
            orderBy: { date: 'desc' }
        })

        // Group by region for map display
        interface RegionGroup {
            region: typeof waterData[0]['region']
            latest: typeof waterData[0]
            history: { date: Date; phLevel: number; turbidity: number; safetyStatus: string }[]
        }

        const byRegion = waterData.reduce<Record<string, RegionGroup>>((acc, item) => {
            const key = item.region.code
            if (!acc[key]) {
                acc[key] = {
                    region: item.region,
                    latest: item,
                    history: []
                }
            }
            acc[key].history.push({
                date: item.date,
                phLevel: item.phLevel,
                turbidity: item.turbidity,
                safetyStatus: item.safetyStatus
            })
            return acc
        }, {})

        // Calculate summary stats
        const latestByRegion = Object.values(byRegion).map(r => r.latest)
        const unsafeCount = latestByRegion.filter(d => d.safetyStatus === 'unsafe').length
        const cautionCount = latestByRegion.filter(d => d.safetyStatus === 'caution').length

        return NextResponse.json({
            data: waterData,
            byRegion: Object.values(byRegion),
            summary: {
                totalRecords: waterData.length,
                regionsMonitored: Object.keys(byRegion).length,
                unsafeRegions: unsafeCount,
                cautionRegions: cautionCount,
                safeRegions: Object.keys(byRegion).length - unsafeCount - cautionCount
            }
        })
    } catch (error) {
        console.error('Water quality error:', error)
        return NextResponse.json({ error: 'Failed to fetch water quality' }, { status: 500 })
    }
}
