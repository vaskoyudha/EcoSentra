/**
 * API Route: Fetch External Air Quality Data
 * 
 * GET /api/external/air-quality
 * 
 * Fetches real-time air quality data from IQAir API
 * for all regions and saves to database.
 */

import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { fetchAirQualityBatch } from '@/lib/external/weather'
import { runFusionPipeline } from '@/lib/fusion'

export async function GET() {
    try {
        // Get all regions with their coordinates
        const regions = await prisma.region.findMany({
            select: {
                id: true,
                name: true,
                latitude: true,
                longitude: true
            }
        })

        // Fetch air quality data for all regions
        const results = await fetchAirQualityBatch(
            regions.map(r => ({
                id: r.id,
                lat: r.latitude,
                lon: r.longitude,
                name: r.name
            }))
        )

        const successful: Array<{ region: string; aqi: number }> = []
        const failed: Array<{ region: string; error: string }> = []

        // Process results and save to database
        for (const { regionId, regionName, result } of results) {
            if (result.success) {
                // Use UTC date to avoid timezone issues
                const now = new Date()
                const todayStart = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0))
                const todayEnd = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999))

                // Find the most recent record for this region (today or latest)
                const existing = await prisma.airQuality.findFirst({
                    where: {
                        regionId,
                        date: {
                            gte: todayStart,
                            lte: todayEnd
                        }
                    },
                    orderBy: { date: 'desc' }
                })

                if (existing) {
                    // Update existing record with real IQAir data
                    await prisma.airQuality.update({
                        where: { id: existing.id },
                        data: {
                            pm25: result.data.pm25,
                            pm10: result.data.pm10,
                            aqi: result.data.aqi,
                            source: 'iqair'
                        }
                    })
                } else {
                    // Create new record if none exists for today
                    await prisma.airQuality.create({
                        data: {
                            regionId,
                            date: todayStart,
                            pm25: result.data.pm25,
                            pm10: result.data.pm10,
                            aqi: result.data.aqi,
                            source: 'iqair'
                        }
                    })
                }

                successful.push({ region: regionName, aqi: result.data.aqi })
            } else {
                failed.push({ region: regionName, error: result.error })
            }
        }

        // Run fusion pipeline to update FusedIndex with new data
        if (successful.length > 0) {
            console.log('Running fusion pipeline with new IQAir data...')
            await runFusionPipeline(new Date())
            console.log('Fusion pipeline completed')
        }

        // Return summary
        return NextResponse.json({
            success: true,
            timestamp: new Date().toISOString(),
            summary: {
                total: regions.length,
                successful: successful.length,
                failed: failed.length
            },
            results: {
                successful,
                failed
            },
            fusionUpdated: successful.length > 0
        })
    } catch (error) {
        console.error('External air quality fetch error:', error)
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        )
    }
}
