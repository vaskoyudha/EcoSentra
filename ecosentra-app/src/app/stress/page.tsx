'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Brain, Wind, Users, Trash2, Volume2, Thermometer, Loader2, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react'

interface StressData {
    id: number
    region: { id: number; code: string; name: string; latitude: number; longitude: number }
    pollutionStress: number
    densityStress: number
    wasteStress: number
    noiseStress: number
    heatStress: number
    overallStress: number
    stressLevel: string
}

interface Summary {
    totalRegions: number
    avgStress: number
    highStressCount: number
    topStressor: string
}

export default function StressPage() {
    const [stressData, setStressData] = useState<StressData[]>([])
    const [summary, setSummary] = useState<Summary | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch('/api/stress-index')
                const data = await res.json()
                setStressData(data.stressData || [])
                setSummary(data.summary)
            } catch (error) {
                console.error('Failed to fetch stress data:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const getStressColor = (level: string) => {
        switch (level) {
            case 'rendah': return 'from-emerald-500 to-green-600'
            case 'sedang': return 'from-amber-500 to-orange-500'
            case 'tinggi': return 'from-orange-500 to-red-500'
            default: return 'from-red-600 to-rose-700'
        }
    }

    const getStressLabel = (level: string) => {
        switch (level) {
            case 'rendah': return 'Rendah'
            case 'sedang': return 'Sedang'
            case 'tinggi': return 'Tinggi'
            default: return 'Ekstrem'
        }
    }

    const getGaugeRotation = (value: number) => {
        // Map 0-100 to -90 to 90 degrees
        return (value / 100) * 180 - 90
    }

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col">
                <Navbar />
                <div className="flex-1 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-purple-50/30 to-indigo-50/30">
            <Navbar />

            {/* Green Header Section */}
            <div className="relative pt-16 pb-8 overflow-hidden">
                <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #047857 0%, #0d9488 50%, #059669 100%)' }} />
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl" />
                </div>
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/20">
                            <Brain className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-bold text-white">Indeks Tekanan Lingkungan</h1>
                            <p className="text-emerald-100">Mengukur beban lingkungan terhadap kesejahteraan masyarakat</p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Average Stress Gauge */}
                <Card className="mb-8 overflow-hidden">
                    <div className="bg-gradient-to-br from-purple-600 to-indigo-700 text-white p-8">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                            <div>
                                <h2 className="text-xl font-semibold mb-2">Indeks Stress Rata-rata</h2>
                                <p className="text-purple-200">Berdasarkan {summary?.totalRegions || 0} wilayah terpantau</p>

                                <div className="mt-4 flex items-center gap-4">
                                    <div className="text-5xl font-bold">{summary?.avgStress.toFixed(1) || 0}</div>
                                    <div className="text-purple-200">
                                        <p className="text-sm">Skala 0-100</p>
                                        <p className="text-white font-medium">
                                            {summary && summary.avgStress < 25 ? 'Baik' : summary && summary.avgStress < 50 ? 'Perlu Perhatian' : summary && summary.avgStress < 75 ? 'Cukup Tinggi' : 'Kritis'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="relative w-48 h-24">
                                {/* Gauge Background */}
                                <div className="absolute inset-0 rounded-t-full border-8 border-b-0 border-white/20 overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500 opacity-50" />
                                </div>
                                {/* Gauge Needle */}
                                <div
                                    className="absolute bottom-0 left-1/2 w-1 h-20 bg-white rounded-full origin-bottom shadow-lg transition-transform duration-1000"
                                    style={{ transform: `translateX(-50%) rotate(${getGaugeRotation(summary?.avgStress || 0)}deg)` }}
                                />
                                <div className="absolute bottom-0 left-1/2 w-4 h-4 -translate-x-1/2 translate-y-1/2 bg-white rounded-full shadow-lg" />
                            </div>
                        </div>

                        <div className="mt-6 flex items-center gap-2 text-purple-200">
                            <AlertCircle className="w-4 h-4" />
                            <span>Faktor stress dominan: <strong className="text-white">{summary?.topStressor || '-'}</strong></span>
                        </div>
                    </div>
                </Card>

                {/* Stress Components */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                    {[
                        { key: 'pollution', label: 'Polusi', icon: Wind, color: 'from-blue-500 to-cyan-500' },
                        { key: 'density', label: 'Kepadatan', icon: Users, color: 'from-violet-500 to-purple-500' },
                        { key: 'waste', label: 'Sampah', icon: Trash2, color: 'from-amber-500 to-orange-500' },
                        { key: 'noise', label: 'Kebisingan', icon: Volume2, color: 'from-pink-500 to-rose-500' },
                        { key: 'heat', label: 'Panas Urban', icon: Thermometer, color: 'from-red-500 to-orange-500' }
                    ].map((item) => {
                        const avgValue = stressData.reduce((acc, d) => acc + (d[`${item.key}Stress` as keyof StressData] as number), 0) / stressData.length || 0
                        return (
                            <Card key={item.key} className="relative overflow-hidden group hover:-translate-y-1 transition-all">
                                <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-5 group-hover:opacity-10 transition-opacity`} />
                                <CardContent className="p-4 text-center relative">
                                    <div className={`w-10 h-10 mx-auto mb-2 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center text-white`}>
                                        <item.icon className="w-5 h-5" />
                                    </div>
                                    <p className="text-2xl font-bold text-slate-900">{avgValue.toFixed(0)}</p>
                                    <p className="text-xs text-slate-500">{item.label}</p>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>

                {/* Regional Stress Data */}
                <Card>
                    <CardHeader>
                        <h2 className="text-lg font-semibold">Indeks Stress per Wilayah</h2>
                    </CardHeader>
                    <CardContent>
                        <div className="grid md:grid-cols-2 gap-4">
                            {stressData.map((data) => (
                                <div
                                    key={data.id}
                                    className={`p-4 rounded-xl bg-gradient-to-br ${getStressColor(data.stressLevel)} text-white`}
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <div>
                                            <h3 className="font-semibold">{data.region.name}</h3>
                                            <span className="text-sm opacity-80">{getStressLabel(data.stressLevel)}</span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-3xl font-bold">{data.overallStress.toFixed(0)}</p>
                                            <p className="text-xs opacity-70">Indeks</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-5 gap-2 text-xs text-center">
                                        {[
                                            { label: 'Polusi', value: data.pollutionStress },
                                            { label: 'Padat', value: data.densityStress },
                                            { label: 'Sampah', value: data.wasteStress },
                                            { label: 'Bising', value: data.noiseStress },
                                            { label: 'Panas', value: data.heatStress }
                                        ].map((item) => (
                                            <div key={item.label} className="bg-white/20 rounded px-2 py-1">
                                                <p className="font-medium">{item.value.toFixed(0)}</p>
                                                <p className="opacity-70 text-[10px]">{item.label}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </main>

            <Footer />
        </div>
    )
}
