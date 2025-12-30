/**
 * Education Modules API
 * GET: List learning modules
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const category = searchParams.get('category')
        const userId = searchParams.get('userId')

        const where: Record<string, unknown> = { isPublished: true }
        if (category) where.category = category

        const modules = await prisma.ecoModule.findMany({
            where,
            orderBy: { order: 'asc' }
        })

        // Get user progress if userId provided
        let progress: Record<number, number> = {}
        if (userId) {
            const userProgress = await prisma.moduleProgress.findMany({
                where: { userId: parseInt(userId) }
            })
            progress = Object.fromEntries(userProgress.map(p => [p.moduleId, p.progress]))
        }

        const modulesWithProgress = modules.map(m => ({
            ...m,
            userProgress: progress[m.id] || 0,
            isCompleted: (progress[m.id] || 0) === 100
        }))

        return NextResponse.json({
            modules: modulesWithProgress,
            categories: [...new Set(modules.map(m => m.category))],
            totalModules: modules.length,
            completedModules: modulesWithProgress.filter(m => m.isCompleted).length
        })
    } catch (error) {
        console.error('Modules error:', error)
        return NextResponse.json({ error: 'Failed to fetch modules' }, { status: 500 })
    }
}
