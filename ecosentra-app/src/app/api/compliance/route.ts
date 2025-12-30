/**
 * Compliance Records API
 * GET: Environmental safety compliance tracking
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const regionId = searchParams.get('regionId')
        const facilityType = searchParams.get('type')

        const where: Record<string, unknown> = {}
        if (regionId) where.regionId = parseInt(regionId)
        if (facilityType) where.facilityType = facilityType

        const records = await prisma.complianceRecord.findMany({
            where,
            include: {
                region: { select: { id: true, code: true, name: true } }
            },
            orderBy: { assessmentDate: 'desc' }
        })

        const formatted = records.map(r => ({
            ...r,
            violations: JSON.parse(r.violations || '[]')
        }))

        const compliant = records.filter(r => r.overallCompliant).length
        const nonCompliant = records.length - compliant

        return NextResponse.json({
            records: formatted,
            summary: {
                total: records.length,
                compliant,
                nonCompliant,
                complianceRate: records.length > 0 ? (compliant / records.length * 100).toFixed(1) : 0,
                avgScore: records.reduce((a, b) => a + b.complianceScore, 0) / records.length || 0,
                byType: {
                    industri: records.filter(r => r.facilityType === 'industri').length,
                    komersial: records.filter(r => r.facilityType === 'komersial').length,
                    publik: records.filter(r => r.facilityType === 'publik').length
                }
            }
        })
    } catch (error) {
        console.error('Compliance error:', error)
        return NextResponse.json({ error: 'Failed to fetch records' }, { status: 500 })
    }
}
