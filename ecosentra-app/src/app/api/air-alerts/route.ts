/**
 * Air Quality Alerts API
 * GET: Fetch active air quality alerts
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const regionId = searchParams.get('regionId')
        const activeOnly = searchParams.get('active') !== 'false'

        const where: Record<string, unknown> = {}
        if (regionId) where.regionId = parseInt(regionId)
        if (activeOnly) where.isActive = true

        const alerts = await prisma.airQualityAlert.findMany({
            where,
            include: {
                region: {
                    select: { id: true, code: true, name: true }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: 50
        })

        // Parse recommendations JSON
        const formattedAlerts = alerts.map(alert => ({
            ...alert,
            recommendations: JSON.parse(alert.recommendations || '[]')
        }))

        return NextResponse.json({
            alerts: formattedAlerts,
            activeCount: alerts.filter(a => a.isActive).length
        })
    } catch (error) {
        console.error('Air alerts error:', error)
        return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 })
    }
}

// POST: Create new alert (admin/system)
export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { regionId, alertLevel, pm25Value, pm10Value, aqiValue, triggerReason, recommendations } = body

        const alert = await prisma.airQualityAlert.create({
            data: {
                regionId,
                alertLevel,
                pm25Value,
                pm10Value,
                aqiValue,
                triggerReason,
                recommendations: JSON.stringify(recommendations || []),
                isActive: true
            },
            include: {
                region: { select: { name: true } }
            }
        })

        return NextResponse.json(alert, { status: 201 })
    } catch (error) {
        console.error('Create alert error:', error)
        return NextResponse.json({ error: 'Failed to create alert' }, { status: 500 })
    }
}
