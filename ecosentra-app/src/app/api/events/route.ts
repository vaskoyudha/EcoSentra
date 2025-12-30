/**
 * Community Events API
 * GET: List community events
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const regionId = searchParams.get('regionId')
        const status = searchParams.get('status')

        const where: Record<string, unknown> = {}
        if (regionId) where.regionId = parseInt(regionId)
        if (status) where.status = status

        const events = await prisma.communityEvent.findMany({
            where,
            include: {
                region: { select: { id: true, code: true, name: true, latitude: true, longitude: true } }
            },
            orderBy: { startDate: 'asc' }
        })

        const upcoming = events.filter(e => e.status === 'upcoming')
        const ongoing = events.filter(e => e.status === 'ongoing')
        const completed = events.filter(e => e.status === 'completed')

        return NextResponse.json({
            events,
            summary: {
                total: events.length,
                upcoming: upcoming.length,
                ongoing: ongoing.length,
                completed: completed.length,
                totalParticipants: events.reduce((sum, e) => sum + e.currentParticipants, 0)
            }
        })
    } catch (error) {
        console.error('Events error:', error)
        return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 })
    }
}
