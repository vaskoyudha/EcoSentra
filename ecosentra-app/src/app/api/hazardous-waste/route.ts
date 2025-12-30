/**
 * Hazardous Waste API
 * GET: List hazardous waste reports
 * POST: Create new report
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const regionId = searchParams.get('regionId')
        const status = searchParams.get('status')
        const category = searchParams.get('category')

        const where: Record<string, unknown> = {}
        if (regionId) where.regionId = parseInt(regionId)
        if (status) where.status = status
        if (category) where.category = category

        const reports = await prisma.hazardousWaste.findMany({
            where,
            include: {
                region: { select: { id: true, code: true, name: true } },
                reportedBy: { select: { id: true, name: true } }
            },
            orderBy: { reportedAt: 'desc' },
            take: 100
        })

        // Summary by status
        const statusCounts = {
            reported: reports.filter(r => r.status === 'reported').length,
            verified: reports.filter(r => r.status === 'verified').length,
            in_progress: reports.filter(r => r.status === 'in_progress').length,
            resolved: reports.filter(r => r.status === 'resolved').length
        }

        return NextResponse.json({
            reports,
            summary: {
                total: reports.length,
                ...statusCounts,
                critical: reports.filter(r => r.urgencyLevel === 'critical').length
            }
        })
    } catch (error) {
        console.error('Hazardous waste error:', error)
        return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { regionId, category, description, latitude, longitude, photoUrl, estimatedVolume, urgencyLevel } = body

        const report = await prisma.hazardousWaste.create({
            data: {
                regionId,
                category,
                description,
                latitude,
                longitude,
                photoUrl,
                estimatedVolume,
                urgencyLevel: urgencyLevel || 'medium',
                status: 'reported'
            },
            include: {
                region: { select: { name: true } }
            }
        })

        return NextResponse.json(report, { status: 201 })
    } catch (error) {
        console.error('Create hazardous waste error:', error)
        return NextResponse.json({ error: 'Failed to create report' }, { status: 500 })
    }
}
