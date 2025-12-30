import { NextRequest, NextResponse } from 'next/server'
import { generateInsight, generateOverallInsight } from '@/lib/insights'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const regionId = searchParams.get('regionId')

        if (regionId) {
            const insight = await generateInsight(parseInt(regionId))
            return NextResponse.json(insight)
        } else {
            const overall = await generateOverallInsight()
            return NextResponse.json(overall)
        }
    } catch (error) {
        console.error('Insights error:', error)
        return NextResponse.json(
            { error: 'Gagal memuat insight' },
            { status: 500 }
        )
    }
}
