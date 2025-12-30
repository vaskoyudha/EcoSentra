/**
 * Health Indicators API
 * GET: Fetch health-environment linkage data
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const regionId = searchParams.get('regionId')
        const months = parseInt(searchParams.get('months') || '6')

        const startDate = new Date()
        startDate.setMonth(startDate.getMonth() - months)

        const where = regionId ? { regionId: parseInt(regionId) } : {}

        const indicators = await prisma.healthIndicator.findMany({
            where: {
                ...where,
                month: { gte: startDate }
            },
            include: {
                region: {
                    select: { id: true, code: true, name: true }
                }
            },
            orderBy: { month: 'desc' }
        })

        // Calculate correlations with environmental data
        const correlations = await Promise.all(
            indicators.map(async (indicator) => {
                const airData = await prisma.airQuality.findFirst({
                    where: {
                        regionId: indicator.regionId,
                        date: {
                            gte: new Date(indicator.month.getFullYear(), indicator.month.getMonth(), 1),
                            lt: new Date(indicator.month.getFullYear(), indicator.month.getMonth() + 1, 1)
                        }
                    },
                    orderBy: { date: 'desc' }
                })

                return {
                    ...indicator,
                    airQuality: airData ? {
                        aqi: airData.aqi,
                        pm25: airData.pm25
                    } : null,
                    correlation: {
                        respiratory_air: airData ? (indicator.respiratoryRate * 0.1 + airData.aqi * 0.05).toFixed(2) : null,
                        waterborne: indicator.waterborneRate > 5 ? 'high' : 'low'
                    }
                }
            })
        )

        return NextResponse.json({
            indicators: correlations,
            summary: {
                totalRecords: indicators.length,
                avgHealthRisk: indicators.reduce((a, b) => a + b.healthRiskScore, 0) / indicators.length || 0,
                highRiskRegions: indicators.filter(i => i.healthRiskScore > 60).length
            }
        })
    } catch (error) {
        console.error('Health indicators error:', error)
        return NextResponse.json({ error: 'Failed to fetch health indicators' }, { status: 500 })
    }
}
