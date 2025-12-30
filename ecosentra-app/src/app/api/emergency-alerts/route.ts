/**
 * Emergency Alerts API
 * GET: Fetch emergency alerts
 * POST: Create new emergency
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

        const alerts = await prisma.emergencyAlert.findMany({
            where,
            include: {
                region: { select: { id: true, code: true, name: true, latitude: true, longitude: true } }
            },
            orderBy: { createdAt: 'desc' },
            take: 50
        })

        const formatted = alerts.map(alert => ({
            ...alert,
            emergencyActions: JSON.parse(alert.emergencyActions || '[]')
        }))

        return NextResponse.json({
            alerts: formatted,
            activeCount: alerts.filter(a => a.isActive).length,
            bySeverity: {
                emergency: alerts.filter(a => a.severity === 'emergency').length,
                critical: alerts.filter(a => a.severity === 'critical').length,
                warning: alerts.filter(a => a.severity === 'warning').length
            }
        })
    } catch (error) {
        console.error('Emergency alerts error:', error)
        return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json()

        const alert = await prisma.emergencyAlert.create({
            data: {
                regionId: body.regionId,
                alertType: body.alertType,
                severity: body.severity,
                title: body.title,
                description: body.description,
                latitude: body.latitude,
                longitude: body.longitude,
                affectedRadius: body.affectedRadius,
                emergencyActions: JSON.stringify(body.emergencyActions || []),
                contactInfo: body.contactInfo,
                isActive: true
            }
        })

        return NextResponse.json(alert, { status: 201 })
    } catch (error) {
        console.error('Create emergency error:', error)
        return NextResponse.json({ error: 'Failed to create alert' }, { status: 500 })
    }
}
