import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET() {
    try {
        // Get latest fused indices for all regions
        const latestIndices = await prisma.fusedIndex.findMany({
            orderBy: { date: 'desc' },
            distinct: ['regionId'],
            include: { region: true },
        })

        // Calculate averages
        const avgOverall = latestIndices.length > 0
            ? latestIndices.reduce((sum, i) => sum + i.overallScore, 0) / latestIndices.length
            : 0

        // Get trend (compare with 7 days ago)
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

        const previousIndices = await prisma.fusedIndex.findMany({
            where: { date: { lte: sevenDaysAgo } },
            orderBy: { date: 'desc' },
            distinct: ['regionId'],
        })

        const prevAvg = previousIndices.length > 0
            ? previousIndices.reduce((sum, i) => sum + i.overallScore, 0) / previousIndices.length
            : avgOverall

        const trend = avgOverall - prevAvg
        const trendPercent = prevAvg > 0 ? ((trend / prevAvg) * 100).toFixed(1) : '0'

        // Reports stats
        const totalReports = await prisma.citizenReport.count()
        const pendingReports = await prisma.citizenReport.count({ where: { status: 'pending' } })

        // Top risk regions
        const topRiskRegions = latestIndices
            .sort((a, b) => a.overallScore - b.overallScore)
            .slice(0, 5)
            .map(i => ({
                region: i.region.name,
                score: i.overallScore,
                riskLevel: i.riskLevel,
            }))

        // Average air quality
        const today = new Date()
        const thirtyDaysAgo = new Date(today)
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

        const recentAir = await prisma.airQuality.aggregate({
            where: { date: { gte: thirtyDaysAgo } },
            _avg: { aqi: true },
        })

        // Average recycle rate
        const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1)
        const recentWaste = await prisma.wasteData.aggregate({
            where: { month: currentMonth },
            _avg: { recycleRate: true },
        })

        return NextResponse.json({
            overallIndex: Math.round(avgOverall * 10) / 10,
            trend: trend >= 0 ? `+${trendPercent}%` : `${trendPercent}%`,
            trendDirection: trend >= 0 ? 'up' : 'down',
            totalReports,
            pendingReports,
            topRiskRegions,
            avgAirQuality: Math.round((recentAir._avg.aqi || 0) * 10) / 10,
            avgRecycleRate: Math.round((recentWaste._avg.recycleRate || 0) * 10) / 10,
            regionsCount: latestIndices.length,
        })
    } catch (error) {
        console.error('Dashboard summary error:', error)
        return NextResponse.json(
            { error: 'Gagal memuat data dashboard' },
            { status: 500 }
        )
    }
}
