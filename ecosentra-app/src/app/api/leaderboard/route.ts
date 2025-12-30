/**
 * Leaderboard API
 * GET: Get rankings by points or trees
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const type = searchParams.get('type') || 'points'
        const limit = parseInt(searchParams.get('limit') || '20')

        if (type === 'points') {
            const leaderboard = await prisma.userPoints.findMany({
                include: {
                    user: { select: { id: true, name: true, email: true } }
                },
                orderBy: { totalPoints: 'desc' },
                take: limit
            })

            return NextResponse.json({
                type: 'points',
                rankings: leaderboard.map((entry, index) => ({
                    rank: index + 1,
                    userId: entry.userId,
                    name: entry.user.name,
                    points: entry.totalPoints,
                    level: entry.level,
                    streak: entry.streak
                }))
            })
        }

        if (type === 'trees') {
            const treeCounts = await prisma.plantedTree.groupBy({
                by: ['userId'],
                _count: { id: true },
                _sum: { estimatedCO2: true },
                orderBy: { _count: { id: 'desc' } },
                take: limit
            })

            const userIds = treeCounts.map(t => t.userId)
            const users = await prisma.user.findMany({
                where: { id: { in: userIds } },
                select: { id: true, name: true }
            })

            const userMap = new Map(users.map(u => [u.id, u.name]))

            return NextResponse.json({
                type: 'trees',
                rankings: treeCounts.map((entry, index) => ({
                    rank: index + 1,
                    userId: entry.userId,
                    name: userMap.get(entry.userId) || 'Unknown',
                    treeCount: entry._count.id,
                    totalCO2: entry._sum.estimatedCO2?.toFixed(2) || '0'
                }))
            })
        }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
    } catch (error) {
        console.error('Leaderboard error:', error)
        return NextResponse.json({ error: 'Failed to fetch leaderboard' }, { status: 500 })
    }
}
