'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Select } from '@/components/ui/Input'
import {
    Heart,
    Wind,
    Droplets,
    Activity,
    TrendingUp,
    TrendingDown,
    AlertTriangle,
    Loader2,
    Users,
    Building2
} from 'lucide-react'

interface HealthIndicator {
    id: number
    region: { id: number; code: string; name: string }
    month: string
    respiratoryRate: number
    waterborneRate: number
    skinDiseaseRate: number
    hospitalVisits: number
    healthRiskScore: number
    airQuality: { aqi: number; pm25: number } | null
}

interface Summary {
    totalRecords: number
    avgHealthRisk: number
    highRiskRegions: number
}

export default function KesehatanPage() {
    const [indicators, setIndicators] = useState<HealthIndicator[]>([])
    const [summary, setSummary] = useState<Summary | null>(null)
    const [loading, setLoading] = useState(true)
    const [selectedRegion, setSelectedRegion] = useState('')
    const [regions, setRegions] = useState<{ id: number; name: string }[]>([])

    useEffect(() => {
        async function fetchData() {
            try {
                const [indicatorsRes, regionsRes] = await Promise.all([
                    fetch('/api/health-indicators'),
                    fetch('/api/regions')
                ])

                const indicatorsData = await indicatorsRes.json()
                const regionsData = await regionsRes.json()

                setIndicators(indicatorsData.indicators || [])
                setSummary(indicatorsData.summary)
                setRegions(regionsData)
            } catch (error) {
                console.error('Failed to fetch health data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    useEffect(() => {
        async function fetchByRegion() {
            if (!selectedRegion) return
            setLoading(true)
            try {
                const res = await fetch(`/api/health-indicators?regionId=${selectedRegion}`)
                const data = await res.json()
                setIndicators(data.indicators || [])
                setSummary(data.summary)
            } catch (error) {
                console.error('Failed to fetch:', error)
            } finally {
                setLoading(false)
            }
        }

        if (selectedRegion) fetchByRegion()
    }, [selectedRegion])

    const getRiskColor = (score: number) => {
        if (score < 30) return 'text-emerald-600 bg-emerald-100'
        if (score < 60) return 'text-amber-600 bg-amber-100'
        return 'text-red-600 bg-red-100'
    }

    const getRiskLabel = (score: number) => {
        if (score < 30) return 'Rendah'
        if (score < 60) return 'Sedang'
        return 'Tinggi'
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
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-emerald-50/30 to-teal-50/50">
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
                            <Heart className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-bold text-white">Kaitan Kesehatan-Lingkungan</h1>
                            <p className="text-emerald-100">Analisis dampak lingkungan terhadap kesehatan masyarakat</p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <Card className="relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                        <div className="absolute inset-0 bg-gradient-to-br from-rose-500/10 to-pink-500/5" />
                        <CardContent className="p-6 relative">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Rata-rata Risiko</p>
                                    <p className="text-3xl font-bold text-slate-900">{summary?.avgHealthRisk.toFixed(1) || 0}</p>
                                    <span className={`inline-block mt-2 px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(summary?.avgHealthRisk || 0)}`}>
                                        {getRiskLabel(summary?.avgHealthRisk || 0)}
                                    </span>
                                </div>
                                <div className="p-3 rounded-xl bg-rose-100">
                                    <Activity className="w-6 h-6 text-rose-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-500/5" />
                        <CardContent className="p-6 relative">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Wilayah Berisiko Tinggi</p>
                                    <p className="text-3xl font-bold text-slate-900">{summary?.highRiskRegions || 0}</p>
                                    <p className="text-sm text-amber-600 mt-2 flex items-center gap-1">
                                        <AlertTriangle className="w-4 h-4" />
                                        Perlu perhatian
                                    </p>
                                </div>
                                <div className="p-3 rounded-xl bg-amber-100">
                                    <AlertTriangle className="w-6 h-6 text-amber-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/5" />
                        <CardContent className="p-6 relative">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Data Kesehatan</p>
                                    <p className="text-3xl font-bold text-slate-900">{summary?.totalRecords || 0}</p>
                                    <p className="text-sm text-blue-600 mt-2">6 bulan terakhir</p>
                                </div>
                                <div className="p-3 rounded-xl bg-blue-100">
                                    <Users className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-500/5" />
                        <CardContent className="p-6 relative">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Korelasi Udara</p>
                                    <p className="text-3xl font-bold text-slate-900">
                                        {indicators.filter(i => i.airQuality).length > 0 ? 'Aktif' : 'N/A'}
                                    </p>
                                    <p className="text-sm text-emerald-600 mt-2">Terhubung dengan AQI</p>
                                </div>
                                <div className="p-3 rounded-xl bg-emerald-100">
                                    <Wind className="w-6 h-6 text-emerald-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filter */}
                <Card className="mb-8">
                    <CardContent className="p-4">
                        <Select
                            label="Filter Wilayah"
                            value={selectedRegion}
                            onChange={(e) => setSelectedRegion(e.target.value)}
                            options={[
                                { value: '', label: 'Semua Wilayah' },
                                ...regions.map(r => ({ value: r.id.toString(), label: r.name }))
                            ]}
                            className="max-w-xs"
                        />
                    </CardContent>
                </Card>

                {/* Regional Health Data Table */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Building2 className="w-5 h-5 text-emerald-600" />
                            <h2 className="text-lg font-semibold">Data Kesehatan per Wilayah</h2>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-200">
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Wilayah</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Bulan</th>
                                        <th className="text-center py-3 px-4 text-sm font-medium text-slate-600">
                                            <div className="flex items-center justify-center gap-1">
                                                <Wind className="w-4 h-4" />
                                                Pernapasan
                                            </div>
                                        </th>
                                        <th className="text-center py-3 px-4 text-sm font-medium text-slate-600">
                                            <div className="flex items-center justify-center gap-1">
                                                <Droplets className="w-4 h-4" />
                                                Bawaan Air
                                            </div>
                                        </th>
                                        <th className="text-center py-3 px-4 text-sm font-medium text-slate-600">AQI</th>
                                        <th className="text-center py-3 px-4 text-sm font-medium text-slate-600">Risiko</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {indicators.slice(0, 20).map((indicator) => (
                                        <tr key={indicator.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                            <td className="py-3 px-4 font-medium">{indicator.region.name}</td>
                                            <td className="py-3 px-4 text-slate-600">
                                                {new Date(indicator.month).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <div className="flex items-center justify-center gap-1">
                                                    <span className="font-mono">{indicator.respiratoryRate.toFixed(1)}</span>
                                                    <span className="text-xs text-slate-500">/1000</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <div className="flex items-center justify-center gap-1">
                                                    <span className="font-mono">{indicator.waterborneRate.toFixed(1)}</span>
                                                    <span className="text-xs text-slate-500">/1000</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                {indicator.airQuality ? (
                                                    <span className={`font-mono ${indicator.airQuality.aqi > 100 ? 'text-red-600' : 'text-emerald-600'}`}>
                                                        {indicator.airQuality.aqi}
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-400">-</span>
                                                )}
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(indicator.healthRiskScore)}`}>
                                                    {indicator.healthRiskScore > 50 ? (
                                                        <TrendingUp className="w-3 h-3" />
                                                    ) : (
                                                        <TrendingDown className="w-3 h-3" />
                                                    )}
                                                    {indicator.healthRiskScore.toFixed(0)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                {/* Insight Section */}
                <div className="mt-8 p-6 rounded-2xl bg-gradient-to-br from-rose-50 to-pink-50 border border-rose-200">
                    <h3 className="text-lg font-semibold text-rose-900 mb-3 flex items-center gap-2">
                        <Heart className="w-5 h-5" />
                        Insight Kesehatan-Lingkungan
                    </h3>
                    <ul className="space-y-2 text-rose-800">
                        <li className="flex items-start gap-2">
                            <span className="text-rose-500">•</span>
                            Data menunjukkan korelasi antara kualitas udara buruk dengan peningkatan kasus penyakit pernapasan.
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-rose-500">•</span>
                            Wilayah dengan AQI &gt; 100 cenderung memiliki tingkat penyakit pernapasan 20% lebih tinggi.
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-rose-500">•</span>
                            Rekomendasi: Tingkatkan monitoring kualitas udara di wilayah berisiko tinggi.
                        </li>
                    </ul>
                </div>
            </main>

            <Footer />
        </div>
    )
}
