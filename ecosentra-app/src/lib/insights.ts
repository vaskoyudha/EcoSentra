/**
 * AI Insights Service
 * Generates natural language summaries and recommendations
 * Mode 1: Rule-based (default)
 * Mode 2: LLM-powered (when GEMINI_API_KEY is set)
 */

import prisma from './db'
import { generateGeminiInsight, isGeminiAvailable } from './gemini'
import { insightCache, getInsightCacheKey } from './insight-cache'


interface InsightData {
    region: {
        id: number
        name: string
        code: string
    }
    latestIndex: {
        airScore: number
        wasteScore: number
        reportScore: number
        overallScore: number
        riskLevel: string
        date: Date
    } | null
    airTrend: 'improving' | 'stable' | 'declining'
    wasteTrend: 'improving' | 'stable' | 'declining'
    recentReportCount: number
    topCategories: string[]
}

interface Insight {
    summary: string
    recommendations: {
        title: string
        description: string
        priority: 'high' | 'medium' | 'low'
        type: 'policy' | 'community' | 'monitoring'
    }[]
    dataSources: string[]
    generatedAt: Date
}

/**
 * Get insight data for a region
 */
async function getInsightData(regionId: number): Promise<InsightData | null> {
    const region = await prisma.region.findUnique({
        where: { id: regionId },
    })

    if (!region) return null

    // Get latest fused index
    const latestIndex = await prisma.fusedIndex.findFirst({
        where: { regionId },
        orderBy: { date: 'desc' },
    })

    // Get air quality trend (last 7 days vs previous 7 days)
    const now = new Date()
    const sevenDaysAgo = new Date(now)
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const fourteenDaysAgo = new Date(now)
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14)

    const recentAir = await prisma.airQuality.aggregate({
        where: {
            regionId,
            date: { gte: sevenDaysAgo },
        },
        _avg: { aqi: true },
    })

    const previousAir = await prisma.airQuality.aggregate({
        where: {
            regionId,
            date: { gte: fourteenDaysAgo, lt: sevenDaysAgo },
        },
        _avg: { aqi: true },
    })

    let airTrend: 'improving' | 'stable' | 'declining' = 'stable'
    if (recentAir._avg.aqi && previousAir._avg.aqi) {
        const diff = previousAir._avg.aqi - recentAir._avg.aqi // Lower AQI = better
        if (diff > 10) airTrend = 'improving'
        else if (diff < -10) airTrend = 'declining'
    }

    // Get waste trend
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

    const currentWaste = await prisma.wasteData.findFirst({
        where: { regionId, month: currentMonth },
    })

    const previousWaste = await prisma.wasteData.findFirst({
        where: { regionId, month: lastMonth },
    })

    let wasteTrend: 'improving' | 'stable' | 'declining' = 'stable'
    if (currentWaste && previousWaste) {
        const diff = currentWaste.recycleRate - previousWaste.recycleRate
        if (diff > 5) wasteTrend = 'improving'
        else if (diff < -5) wasteTrend = 'declining'
    }

    // Get recent reports
    const thirtyDaysAgo = new Date(now)
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const recentReports = await prisma.citizenReport.findMany({
        where: {
            regionId,
            createdAt: { gte: thirtyDaysAgo },
            status: 'approved',
        },
    })

    // Get top categories
    const categoryCounts: Record<string, number> = {}
    recentReports.forEach(r => {
        categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1
    })
    const topCategories = Object.entries(categoryCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([cat]) => cat)

    return {
        region: { id: region.id, name: region.name, code: region.code },
        latestIndex,
        airTrend,
        wasteTrend,
        recentReportCount: recentReports.length,
        topCategories,
    }
}

/**
 * Generate rule-based insight
 */
function generateRuleBasedInsight(data: InsightData): Insight {
    const { region, latestIndex, airTrend, wasteTrend, recentReportCount, topCategories } = data

    // Build summary
    let summary = `Kondisi lingkungan ${region.name} `

    if (!latestIndex) {
        summary += 'belum memiliki data indeks yang cukup untuk analisis.'
        return {
            summary,
            recommendations: [{
                title: 'Kumpulkan Data Lebih Banyak',
                description: 'Diperlukan pengumpulan data kualitas udara dan pengelolaan sampah untuk analisis yang akurat.',
                priority: 'high',
                type: 'monitoring',
            }],
            dataSources: [],
            generatedAt: new Date(),
        }
    }

    // Overall condition
    if (latestIndex.overallScore >= 80) {
        summary += 'dalam kondisi **baik** '
    } else if (latestIndex.overallScore >= 60) {
        summary += 'dalam kondisi **cukup** '
    } else if (latestIndex.overallScore >= 40) {
        summary += 'dalam kondisi **perlu perhatian** '
    } else {
        summary += 'dalam kondisi **kritis** '
    }

    summary += `dengan skor indeks ${latestIndex.overallScore.toFixed(1)}/100. `

    // Air quality analysis
    summary += `Kualitas udara `
    if (latestIndex.airScore >= 80) summary += 'sangat baik'
    else if (latestIndex.airScore >= 60) summary += 'cukup baik'
    else if (latestIndex.airScore >= 40) summary += 'kurang baik'
    else summary += 'buruk'

    if (airTrend === 'improving') summary += ' dan menunjukkan tren membaik'
    else if (airTrend === 'declining') summary += ' dan menunjukkan tren memburuk'
    summary += '. '

    // Waste analysis
    summary += `Tingkat daur ulang `
    if (latestIndex.wasteScore >= 80) summary += 'sangat tinggi'
    else if (latestIndex.wasteScore >= 60) summary += 'cukup baik'
    else if (latestIndex.wasteScore >= 40) summary += 'perlu ditingkatkan'
    else summary += 'masih rendah'
    summary += '. '

    // Reports
    if (recentReportCount > 0) {
        summary += `Terdapat ${recentReportCount} laporan warga dalam 30 hari terakhir`
        if (topCategories.length > 0) {
            summary += ` dengan kategori utama: ${topCategories.join(', ')}`
        }
        summary += '.'
    }

    // Generate recommendations
    const recommendations: Insight['recommendations'] = []

    // Air quality recommendations
    if (latestIndex.airScore < 60) {
        recommendations.push({
            title: 'Tingkatkan Kualitas Udara',
            description: 'Pertimbangkan pembatasan kendaraan di jam sibuk, penghijauan kawasan, dan pemantauan sumber polusi industri.',
            priority: latestIndex.airScore < 40 ? 'high' : 'medium',
            type: 'policy',
        })
    }

    if (airTrend === 'declining') {
        recommendations.push({
            title: 'Investigasi Penurunan Kualitas Udara',
            description: 'Tren kualitas udara menurun. Identifikasi sumber polusi baru dan evaluasi efektivitas kebijakan yang ada.',
            priority: 'high',
            type: 'monitoring',
        })
    }

    // Waste recommendations
    if (latestIndex.wasteScore < 60) {
        recommendations.push({
            title: 'Tingkatkan Program Daur Ulang',
            description: 'Kampanyekan pemilahan sampah rumah tangga, tambah titik bank sampah, dan berikan insentif untuk warga yang aktif mendaur ulang.',
            priority: latestIndex.wasteScore < 40 ? 'high' : 'medium',
            type: 'community',
        })
    }

    // Report-based recommendations
    if (topCategories.includes('sampah')) {
        recommendations.push({
            title: 'Atasi Masalah Sampah Liar',
            description: 'Banyak laporan terkait sampah. Tingkatkan patroli kebersihan dan tindak pelanggar dengan tegas.',
            priority: 'medium',
            type: 'policy',
        })
    }

    if (topCategories.includes('banjir')) {
        recommendations.push({
            title: 'Antisipasi Banjir',
            description: 'Terdapat laporan risiko banjir. Periksa drainase, normalisasi saluran air, dan siapkan sistem peringatan dini.',
            priority: 'high',
            type: 'policy',
        })
    }

    // Overall good condition recommendation
    if (latestIndex.overallScore >= 80 && recommendations.length === 0) {
        recommendations.push({
            title: 'Pertahankan Kondisi Baik',
            description: 'Kondisi lingkungan sudah baik. Terus pantau dan lakukan pemeliharaan rutin untuk menjaga kualitas.',
            priority: 'low',
            type: 'monitoring',
        })
    }

    return {
        summary,
        recommendations,
        dataSources: [
            'Data Kualitas Udara (PM2.5, PM10, AQI)',
            'Data Pengelolaan Sampah',
            'Laporan Warga Terverifikasi',
        ],
        generatedAt: new Date(),
    }
}

/**
 * Generate insight for a region
 */
export async function generateInsight(regionId: number): Promise<Insight> {
    const data = await getInsightData(regionId)

    if (!data) {
        return {
            summary: 'Wilayah tidak ditemukan.',
            recommendations: [],
            dataSources: [],
            generatedAt: new Date(),
        }
    }

    // Check cache first
    const cacheKey = getInsightCacheKey(regionId, 'llm')
    const cached = insightCache.get<Insight>(cacheKey)
    if (cached) {
        console.log(`[Insights] Using cached insight for region ${regionId}`)
        return cached
    }

    // Check if LLM mode is enabled
    if (isGeminiAvailable() && data.latestIndex) {
        console.log(`[Insights] Generating Gemini insight for region ${regionId}`)

        const llmResponse = await generateGeminiInsight({
            regionName: data.region.name,
            regionCode: data.region.code,
            overallScore: data.latestIndex.overallScore,
            airScore: data.latestIndex.airScore,
            wasteScore: data.latestIndex.wasteScore,
            reportScore: data.latestIndex.reportScore,
            riskLevel: data.latestIndex.riskLevel,
            airTrend: data.airTrend,
            wasteTrend: data.wasteTrend,
            recentReportCount: data.recentReportCount,
            topCategories: data.topCategories,
        })

        if (llmResponse) {
            const insight: Insight = {
                summary: llmResponse.summary,
                recommendations: llmResponse.recommendations,
                dataSources: [
                    'Data Kualitas Udara (PM2.5, PM10, AQI)',
                    'Data Pengelolaan Sampah',
                    'Laporan Warga Terverifikasi',
                    'Analisis AI (Gemini Interactions API)',
                ],
                generatedAt: new Date(),
            }

            // Cache the result
            insightCache.set(cacheKey, insight)
            console.log(`[Insights] LLM insight cached for region ${regionId}`)

            return insight
        }

        console.log(`[Insights] Gemini failed, falling back to rule-based for region ${regionId}`)
    }

    // Fallback to rule-based
    return generateRuleBasedInsight(data)
}


/**
 * Get insight for all regions (summary)
 */
export async function generateOverallInsight(): Promise<{
    totalRegions: number
    avgScore: number
    criticalRegions: string[]
    summary: string
}> {
    const latestIndices = await prisma.fusedIndex.findMany({
        orderBy: { date: 'desc' },
        distinct: ['regionId'],
        include: { region: true },
    })

    if (latestIndices.length === 0) {
        return {
            totalRegions: 0,
            avgScore: 0,
            criticalRegions: [],
            summary: 'Belum ada data indeks lingkungan yang tersedia.',
        }
    }

    const avgScore = latestIndices.reduce((sum, i) => sum + i.overallScore, 0) / latestIndices.length
    const criticalRegions = latestIndices
        .filter(i => i.riskLevel === 'critical' || i.riskLevel === 'high')
        .map(i => i.region.name)

    let summary = `Dari ${latestIndices.length} wilayah yang dipantau, rata-rata skor lingkungan adalah ${avgScore.toFixed(1)}/100. `

    if (criticalRegions.length > 0) {
        summary += `Terdapat ${criticalRegions.length} wilayah dengan risiko tinggi yang memerlukan perhatian: ${criticalRegions.join(', ')}.`
    } else {
        summary += 'Semua wilayah dalam kondisi terpantau dengan baik.'
    }

    return {
        totalRegions: latestIndices.length,
        avgScore: Math.round(avgScore * 10) / 10,
        criticalRegions,
        summary,
    }
}
