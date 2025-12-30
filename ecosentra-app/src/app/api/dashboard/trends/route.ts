import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const regionId = searchParams.get('regionId')
        const days = parseInt(searchParams.get('days') || '30')

        const endDate = new Date()
        const startDate = new Date()
        startDate.setDate(startDate.getDate() - days)

        const where = {
            date: { gte: startDate, lte: endDate },
            ...(regionId && { regionId: parseInt(regionId) }),
        }

        const indices = await prisma.fusedIndex.findMany({
            where,
            orderBy: { date: 'asc' },
            include: { region: true },
        })

        // Group by date for trend data
        const trendMap = new Map<string, { date: string; avgScore: number; count: number }>()

        indices.forEach((index) => {
            const dateKey = index.date.toISOString().split('T')[0]
            const existing = trendMap.get(dateKey)
            if (existing) {
                existing.avgScore = (existing.avgScore * existing.count + index.overallScore) / (existing.count + 1)
                existing.count++
            } else {
                trendMap.set(dateKey, { date: dateKey, avgScore: index.overallScore, count: 1 })
            }
        })

        const trends = Array.from(trendMap.values()).map(t => ({
            date: t.date,
            value: Math.round(t.avgScore * 10) / 10,
        }))

        return NextResponse.json({ trends })
    } catch (error) {
        console.error('Dashboard trends error:', error)
        return NextResponse.json(
            { error: 'Gagal memuat data tren' },
            { status: 500 }
        )
    }
}
