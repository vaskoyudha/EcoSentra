/**
 * Planted Trees API
 * GET: List planted trees
 * POST: Register new tree planting
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const userId = searchParams.get('userId')
        const regionId = searchParams.get('regionId')
        const limit = parseInt(searchParams.get('limit') || '50')

        const where: Record<string, unknown> = {}
        if (userId) where.userId = parseInt(userId)
        if (regionId) where.regionId = parseInt(regionId)

        const trees = await prisma.plantedTree.findMany({
            where,
            include: {
                region: { select: { id: true, code: true, name: true } },
                user: { select: { id: true, name: true } }
            },
            orderBy: { plantedAt: 'desc' },
            take: limit
        })

        // Calculate total impact
        const totalCO2 = trees.reduce((sum, t) => sum + t.estimatedCO2, 0)
        const totalO2 = trees.reduce((sum, t) => sum + t.estimatedO2, 0)

        return NextResponse.json({
            trees,
            summary: {
                totalTrees: trees.length,
                totalCO2Absorbed: totalCO2.toFixed(2),
                totalO2Produced: totalO2.toFixed(2),
                avgTempReduction: (trees.reduce((sum, t) => sum + t.tempReduction, 0) / trees.length || 0).toFixed(3)
            }
        })
    } catch (error) {
        console.error('Trees error:', error)
        return NextResponse.json({ error: 'Failed to fetch trees' }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { regionId, userId, treeSpecies, nickname, latitude, longitude, photoUrl } = body

        const tree = await prisma.plantedTree.create({
            data: {
                regionId,
                userId,
                treeSpecies,
                nickname,
                latitude,
                longitude,
                photoUrl,
                status: 'planted',
                estimatedCO2: 0,
                estimatedO2: 0,
                tempReduction: 0
            },
            include: {
                region: { select: { name: true } },
                user: { select: { name: true } }
            }
        })

        // Award points to user
        await prisma.userPoints.upsert({
            where: { userId },
            update: { totalPoints: { increment: 50 } },
            create: { userId, totalPoints: 50, level: 1, streak: 0 }
        })

        return NextResponse.json({ ...tree, pointsAwarded: 50 }, { status: 201 })
    } catch (error) {
        console.error('Create tree error:', error)
        return NextResponse.json({ error: 'Failed to create tree' }, { status: 500 })
    }
}
