/**
 * User Points & Badges API
 * GET: Get user points and badges
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const userId = searchParams.get('userId')

        if (!userId) {
            return NextResponse.json({ error: 'userId required' }, { status: 400 })
        }

        const userPoints = await prisma.userPoints.findUnique({
            where: { userId: parseInt(userId) }
        })

        const userBadges = await prisma.userBadge.findMany({
            where: { userId: parseInt(userId) },
            include: {
                badge: true
            },
            orderBy: { earnedAt: 'desc' }
        })

        const allBadges = await prisma.badge.findMany()

        return NextResponse.json({
            points: userPoints || { totalPoints: 0, level: 1, streak: 0 },
            earnedBadges: userBadges.map(ub => ({
                ...ub.badge,
                earnedAt: ub.earnedAt
            })),
            allBadges,
            unlockedCount: userBadges.length,
            totalBadges: allBadges.length
        })
    } catch (error) {
        console.error('Points error:', error)
        return NextResponse.json({ error: 'Failed to fetch points' }, { status: 500 })
    }
}
