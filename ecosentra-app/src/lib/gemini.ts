/**
 * Gemini Interactions API Client Service
 * Menggunakan @google/genai package (Interactions API - Beta)
 * Dokumentasi: https://ai.google.dev/gemini-api/docs/interactions
 */

import { GoogleGenAI } from '@google/genai'

// Lazy initialization untuk menghindari error jika API key tidak tersedia
let genaiClient: GoogleGenAI | null = null

function getGenAIClient(): GoogleGenAI | null {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey || apiKey.length === 0) {
        return null
    }

    if (!genaiClient) {
        genaiClient = new GoogleGenAI({ apiKey })
    }

    return genaiClient
}

export interface LLMInsightRequest {
    regionName: string
    regionCode: string
    overallScore: number
    airScore: number
    wasteScore: number
    reportScore: number
    riskLevel: string
    airTrend: 'improving' | 'stable' | 'declining'
    wasteTrend: 'improving' | 'stable' | 'declining'
    recentReportCount: number
    topCategories: string[]
}

export interface LLMInsightResponse {
    summary: string
    recommendations: {
        title: string
        description: string
        priority: 'high' | 'medium' | 'low'
        type: 'policy' | 'community' | 'monitoring'
    }[]
}

/**
 * Generate insight menggunakan Gemini Interactions API
 */
export async function generateGeminiInsight(data: LLMInsightRequest): Promise<LLMInsightResponse | null> {
    const client = getGenAIClient()

    if (!client) {
        console.log('Gemini client not available (no API key)')
        return null
    }

    const prompt = `Kamu adalah analis lingkungan untuk Pemerintah DKI Jakarta. 
Tugasmu adalah memberikan insight dan rekomendasi berdasarkan data lingkungan wilayah.
Gunakan bahasa Indonesia yang profesional tapi mudah dipahami.

Analisis data lingkungan wilayah ${data.regionName} (${data.regionCode}):

DATA INDEKS:
- Skor Keseluruhan: ${data.overallScore.toFixed(1)}/100
- Skor Kualitas Udara: ${data.airScore.toFixed(1)}/100 (tren: ${data.airTrend === 'improving' ? 'membaik' : data.airTrend === 'declining' ? 'memburuk' : 'stabil'})
- Skor Daur Ulang: ${data.wasteScore.toFixed(1)}/100 (tren: ${data.wasteTrend === 'improving' ? 'membaik' : data.wasteTrend === 'declining' ? 'memburuk' : 'stabil'})
- Skor Laporan Warga: ${data.reportScore.toFixed(1)}/100
- Level Risiko: ${data.riskLevel}

LAPORAN WARGA (30 hari terakhir):
- Jumlah: ${data.recentReportCount} laporan
- Kategori Utama: ${data.topCategories.length > 0 ? data.topCategories.join(', ') : 'Tidak ada'}

Berikan respons dalam format JSON dengan struktur:
{
  "summary": "Ringkasan kondisi lingkungan dalam 2-3 kalimat yang informatif",
  "recommendations": [
    {
      "title": "Judul rekomendasi singkat",
      "description": "Deskripsi aksi yang spesifik dan actionable",
      "priority": "high|medium|low",
      "type": "policy|community|monitoring"
    }
  ]
}

Berikan maksimal 3 rekomendasi yang paling relevan. Prioritas harus sesuai dengan urgensi masalah.`

    try {
        // Use gemini-2.5-flash (recommended for Interactions API)
        const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash'

        // Create interaction using Interactions API
        const interaction = await client.interactions.create({
            model: modelName,
            input: prompt,
            store: false, // Don't store for privacy (opt-out dari data retention)
        })

        // Check if interaction completed successfully
        if (interaction.status !== 'completed') {
            console.error('Gemini interaction failed:', interaction.status)
            return null
        }

        // Get the last output
        const outputs = interaction.outputs
        if (!outputs || outputs.length === 0) {
            console.error('Empty outputs from Gemini interaction')
            return null
        }

        const lastOutput = outputs[outputs.length - 1]

        // Type guard to check if output has text
        if (!('text' in lastOutput) || !lastOutput.text) {
            console.error('No text content in Gemini output')
            return null
        }

        const content = lastOutput.text

        // Parse JSON response - might be wrapped in markdown
        let jsonContent = content.trim()
        if (jsonContent.startsWith('```json')) {
            jsonContent = jsonContent.slice(7)
        }
        if (jsonContent.startsWith('```')) {
            jsonContent = jsonContent.slice(3)
        }
        if (jsonContent.endsWith('```')) {
            jsonContent = jsonContent.slice(0, -3)
        }
        jsonContent = jsonContent.trim()

        const parsed = JSON.parse(jsonContent) as LLMInsightResponse

        // Validate response structure
        if (!parsed.summary || !Array.isArray(parsed.recommendations)) {
            console.error('Invalid response structure from Gemini')
            return null
        }

        return parsed
    } catch (error) {
        console.error('Gemini Interactions API error:', error)
        return null
    }
}

/**
 * Check if Gemini is available
 */
export function isGeminiAvailable(): boolean {
    const apiKey = process.env.GEMINI_API_KEY
    return !!(apiKey && apiKey.length > 0)
}
