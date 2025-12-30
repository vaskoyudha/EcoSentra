/**
 * Fusion Pipeline - Menggabungkan data dari berbagai sumber
 * dan menghitung Environmental Index Score
 */

import prisma from './db'

// Scoring functions (0-100, higher = better)

/**
 * Calculate air quality score from AQI
 * AQI 0-50 = Good (100-80), 51-100 = Moderate (79-60), 
 * 101-150 = Unhealthy for Sensitive (59-40), 151-200 = Unhealthy (39-20),
 * 201-300 = Very Unhealthy (19-5), 300+ = Hazardous (5-0)
 */
function calculateAirScore(aqi: number): number {
    if (aqi <= 50) return 100 - (aqi * 0.4)
    if (aqi <= 100) return 80 - ((aqi - 50) * 0.4)
    if (aqi <= 150) return 60 - ((aqi - 100) * 0.4)
    if (aqi <= 200) return 40 - ((aqi - 150) * 0.4)
    if (aqi <= 300) return 20 - ((aqi - 200) * 0.15)
    return Math.max(0, 5 - ((aqi - 300) * 0.05))
}

/**
 * Calculate waste score from recycle rate
 * Higher recycle rate = better score
 */
function calculateWasteScore(recycleRate: number): number {
    // recycleRate is 0-100 percentage
    return Math.min(100, recycleRate * 1.5) // Bonus for high recycling
}

/**
 * Calculate report score based on report density and severity
 * More reports = lower score (indicates more problems)
 */
function calculateReportScore(reportCount: number, approvedCount: number): number {
    if (reportCount === 0) return 100
    const approvedRatio = approvedCount / reportCount
    const penaltyPerReport = 2
    const basePenalty = reportCount * penaltyPerReport * approvedRatio
    return Math.max(0, 100 - basePenalty)
}

/**
 * Determine risk level from overall score
 */
function getRiskLevel(score: number): string {
    if (score >= 80) return 'low'
    if (score >= 60) return 'medium'
    if (score >= 40) return 'high'
    return 'critical'
}

/**
 * Run fusion pipeline for a specific date
 */
export async function runFusionPipeline(targetDate: Date) {
    // Use UTC dates consistently to match AirQuality data
    const now = targetDate
    const startOfDay = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0))
    const endOfDay = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999))

    console.log(`Running fusion pipeline for ${startOfDay.toISOString().split('T')[0]}`)

    const regions = await prisma.region.findMany()

    // Get start of month for waste data (UTC)
    const monthStart = new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1))

    for (const region of regions) {
        // Get air quality data for the day, prioritize real data over mock
        const airData = await prisma.airQuality.findFirst({
            where: {
                regionId: region.id,
                date: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
            },
            orderBy: [
                { source: 'desc' }, // 'openweathermap' comes after 'mock' alphabetically
                { date: 'desc' }
            ],
        })

        // Get waste data for the month
        const wasteData = await prisma.wasteData.findFirst({
            where: {
                regionId: region.id,
                month: monthStart,
            },
        })

        // Get report count for the last 30 days
        const thirtyDaysAgo = new Date(targetDate)
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

        const reports = await prisma.citizenReport.findMany({
            where: {
                regionId: region.id,
                createdAt: {
                    gte: thirtyDaysAgo,
                    lte: endOfDay,
                },
            },
        })

        const totalReports = reports.length
        const approvedReports = reports.filter(r => r.status === 'approved').length

        // Calculate scores
        const airScore = airData ? calculateAirScore(airData.aqi) : 75 // Default if no data
        const wasteScore = wasteData ? calculateWasteScore(wasteData.recycleRate) : 50 // Default if no data
        const reportScore = calculateReportScore(totalReports, approvedReports)

        // Weighted overall score
        const weights = { air: 0.4, waste: 0.3, report: 0.3 }
        const overallScore =
            airScore * weights.air +
            wasteScore * weights.waste +
            reportScore * weights.report

        const riskLevel = getRiskLevel(overallScore)

        // Upsert fused index
        await prisma.fusedIndex.upsert({
            where: {
                regionId_date: {
                    regionId: region.id,
                    date: startOfDay,
                },
            },
            update: {
                airScore: Math.round(airScore * 10) / 10,
                wasteScore: Math.round(wasteScore * 10) / 10,
                reportScore: Math.round(reportScore * 10) / 10,
                overallScore: Math.round(overallScore * 10) / 10,
                riskLevel,
            },
            create: {
                regionId: region.id,
                date: startOfDay,
                airScore: Math.round(airScore * 10) / 10,
                wasteScore: Math.round(wasteScore * 10) / 10,
                reportScore: Math.round(reportScore * 10) / 10,
                overallScore: Math.round(overallScore * 10) / 10,
                riskLevel,
            },
        })

        console.log(`  ${region.name}: Overall=${overallScore.toFixed(1)}, Risk=${riskLevel}`)
    }

    console.log('Fusion pipeline completed!')
}

/**
 * Run fusion for multiple days (backfill)
 */
export async function backfillFusion(startDate: Date, endDate: Date) {
    const current = new Date(startDate)
    while (current <= endDate) {
        await runFusionPipeline(new Date(current))
        current.setDate(current.getDate() + 1)
    }
}
