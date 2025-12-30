'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Badge, RiskBadge } from '@/components/ui/Badge'
import { Select } from '@/components/ui/Input'
import { TrendChart } from '@/components/charts/LineChart'
import { RegionalBarChart } from '@/components/charts/BarChart'
import {
    TrendingUp,
    TrendingDown,
    FileText,
    AlertTriangle,
    Wind,
    Recycle,
    MapPin,
    Loader2
} from 'lucide-react'

interface DashboardSummary {
    overallIndex: number
    trend: string
    trendDirection: 'up' | 'down'
    totalReports: number
    pendingReports: number
    topRiskRegions: { region: string; score: number; riskLevel: string }[]
    avgAirQuality: number
    avgRecycleRate: number
    regionsCount: number
}

interface Region {
    id: number
    code: string
    name: string
}

export default function DashboardPage() {
    const [summary, setSummary] = useState<DashboardSummary | null>(null)
    const [trends, setTrends] = useState<{ date: string; value: number }[]>([])
    const [regions, setRegions] = useState<Region[]>([])
    const [selectedRegion, setSelectedRegion] = useState<string>('')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchData() {
            try {
                const [summaryRes, trendsRes, regionsRes] = await Promise.all([
                    fetch('/api/dashboard/summary'),
                    fetch('/api/dashboard/trends'),
                    fetch('/api/regions'),
                ])

                const summaryData = await summaryRes.json()
                const trendsData = await trendsRes.json()
                const regionsData = await regionsRes.json()

                setSummary(summaryData)
                setTrends(trendsData.trends || [])
                setRegions(regionsData)
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    useEffect(() => {
        async function fetchTrends() {
            const url = selectedRegion
                ? `/api/dashboard/trends?regionId=${selectedRegion}`
                : '/api/dashboard/trends'

            const res = await fetch(url)
            const data = await res.json()
            setTrends(data.trends || [])
        }

        if (!loading) {
            fetchTrends()
        }
    }, [selectedRegion, loading])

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

    const kpiCards = [
        {
            title: 'Indeks Lingkungan',
            value: summary?.overallIndex.toFixed(1) || '0',
            subtitle: summary?.trend || '-',
            icon: summary?.trendDirection === 'up' ? TrendingUp : TrendingDown,
            color: summary?.trendDirection === 'up' ? 'text-emerald-600' : 'text-red-600',
            bgColor: summary?.trendDirection === 'up' ? 'bg-emerald-100' : 'bg-red-100',
        },
        {
            title: 'Total Laporan',
            value: summary?.totalReports.toString() || '0',
            subtitle: `${summary?.pendingReports || 0} menunggu verifikasi`,
            icon: FileText,
            color: 'text-blue-600',
            bgColor: 'bg-blue-100',
        },
        {
            title: 'Rata-rata AQI',
            value: summary?.avgAirQuality.toString() || '0',
            subtitle: 'Indeks Kualitas Udara',
            icon: Wind,
            color: 'text-amber-600',
            bgColor: 'bg-amber-100',
        },
        {
            title: 'Tingkat Daur Ulang',
            value: `${summary?.avgRecycleRate || 0}%`,
            subtitle: 'Rata-rata bulan ini',
            icon: Recycle,
            color: 'text-teal-600',
            bgColor: 'bg-teal-100',
        },
    ]

    const regionalData = summary?.topRiskRegions.map(r => ({
        name: r.region,
        value: r.score,
        riskLevel: r.riskLevel,
    })) || []

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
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
                            <TrendingUp className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-bold text-white">Dashboard</h1>
                            <p className="text-emerald-100">Pantau kondisi lingkungan di {summary?.regionsCount || 0} wilayah</p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {kpiCards.map((kpi, index) => {
                        const Icon = kpi.icon
                        return (
                            <Card key={index}>
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-sm text-slate-600 mb-1">{kpi.title}</p>
                                            <p className="text-3xl font-bold text-slate-900">{kpi.value}</p>
                                            <p className={`text-sm mt-1 ${kpi.color}`}>{kpi.subtitle}</p>
                                        </div>
                                        <div className={`p-3 rounded-xl ${kpi.bgColor}`}>
                                            <Icon className={`w-6 h-6 ${kpi.color}`} />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>

                {/* Charts Row */}
                <div className="grid lg:grid-cols-2 gap-6 mb-8">
                    {/* Trend Chart */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-semibold">Tren Indeks Lingkungan</h2>
                                <Select
                                    value={selectedRegion}
                                    onChange={(e) => setSelectedRegion(e.target.value)}
                                    options={[
                                        { value: '', label: 'Semua Wilayah' },
                                        ...regions.map(r => ({ value: r.id.toString(), label: r.name }))
                                    ]}
                                    className="w-48"
                                />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <TrendChart
                                data={trends.slice(-30).map(t => ({
                                    date: t.date.slice(5), // MM-DD format
                                    value: t.value,
                                }))}
                                valueLabel="Skor Indeks"
                            />
                        </CardContent>
                    </Card>

                    {/* Regional Comparison */}
                    <Card>
                        <CardHeader>
                            <h2 className="text-lg font-semibold">Perbandingan Wilayah (Risiko Tertinggi)</h2>
                        </CardHeader>
                        <CardContent>
                            <RegionalBarChart
                                data={regionalData}
                                valueLabel="Skor Indeks"
                            />
                        </CardContent>
                    </Card>
                </div>

                {/* Risk Regions Table */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-amber-600" />
                            <h2 className="text-lg font-semibold">Wilayah Perlu Perhatian</h2>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-200">
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Wilayah</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Skor</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Level Risiko</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {summary?.topRiskRegions.map((region, index) => (
                                        <tr key={index} className="border-b border-slate-100 hover:bg-slate-50">
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="w-4 h-4 text-slate-400" />
                                                    <span className="font-medium">{region.region}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <span className="font-mono">{region.score.toFixed(1)}</span>
                                            </td>
                                            <td className="py-3 px-4">
                                                <RiskBadge level={region.riskLevel} />
                                            </td>
                                            <td className="py-3 px-4">
                                                <a
                                                    href={`/insight?region=${index + 1}`}
                                                    className="text-emerald-600 hover:text-emerald-700 text-sm font-medium"
                                                >
                                                    Lihat Insight →
                                                </a>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </main>

            <Footer />
        </div>
    )
}
