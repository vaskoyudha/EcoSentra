/**
 * OpenAI Client Service
 * Wrapper untuk GPT API dengan error handling dan structured output
 */

import OpenAI from 'openai'

// Lazy initialization untuk menghindari error jika API key tidak tersedia
let openaiClient: OpenAI | null = null

function getOpenAIClient(): OpenAI | null {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey || apiKey.length === 0) {
        return null
    }

    if (!openaiClient) {
        openaiClient = new OpenAI({ apiKey })
    }

    return openaiClient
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
 * Generate insight menggunakan OpenAI GPT
 */
export async function generateLLMInsight(data: LLMInsightRequest): Promise<LLMInsightResponse | null> {
    const client = getOpenAIClient()

    if (!client) {
        console.log('OpenAI client not available (no API key)')
        return null
    }

    const systemPrompt = `Kamu adalah analis lingkungan untuk Pemerintah DKI Jakarta. 
Tugasmu adalah memberikan insight dan rekomendasi berdasarkan data lingkungan wilayah.
Gunakan bahasa Indonesia yang profesional tapi mudah dipahami.
Berikan jawaban dalam format JSON yang terstruktur.`

    const userPrompt = `Analisis data lingkungan wilayah ${data.regionName} (${data.regionCode}):

DATA INDEKS:
- Skor Keseluruhan: ${data.overallScore.toFixed(1)}/100
- Skor Kualitas Udara: ${data.airScore.toFixed(1)}/100 (tren: ${data.airTrend === 'improving' ? 'membaik' : data.airTrend === 'declining' ? 'memburuk' : 'stabil'})
- Skor Daur Ulang: ${data.wasteScore.toFixed(1)}/100 (tren: ${data.wasteTrend === 'improving' ? 'membaik' : data.wasteTrend === 'declining' ? 'memburuk' : 'stabil'})
- Skor Laporan Warga: ${data.reportScore.toFixed(1)}/100
- Level Risiko: ${data.riskLevel}

LAPORAN WARGA (30 hari terakhir):
- Jumlah: ${data.recentReportCount} laporan
- Kategori Utama: ${data.topCategories.length > 0 ? data.topCategories.join(', ') : 'Tidak ada'}

Berikan respons dalam format JSON berikut:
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
        const response = await client.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ],
            response_format: { type: 'json_object' },
            temperature: 0.7,
            max_tokens: 1000,
        })

        const content = response.choices[0]?.message?.content
        if (!content) {
            console.error('Empty response from OpenAI')
            return null
        }

        const parsed = JSON.parse(content) as LLMInsightResponse

        // Validate response structure
        if (!parsed.summary || !Array.isArray(parsed.recommendations)) {
            console.error('Invalid response structure from OpenAI')
            return null
        }

        return parsed
    } catch (error) {
        console.error('OpenAI API error:', error)
        return null
    }
}

/**
 * Check if OpenAI is available
 */
export function isOpenAIAvailable(): boolean {
    const apiKey = process.env.OPENAI_API_KEY
    return !!(apiKey && apiKey.length > 0)
}
