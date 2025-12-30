'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Droplets, AlertTriangle, CheckCircle, Loader2, Beaker, Activity, MapPin } from 'lucide-react'

interface WaterData {
    id: number
    region: { id: number; code: string; name: string; latitude: number; longitude: number }
    date: string
    phLevel: number
    turbidity: number
    dissolvedOxygen: number
    coliformCount: number
    safetyStatus: string
}

interface Summary {
    totalRecords: number
    regionsMonitored: number
    unsafeRegions: number
    cautionRegions: number
    safeRegions: number
}

export default function AirPage() {
    const [waterData, setWaterData] = useState<WaterData[]>([])
    const [summary, setSummary] = useState<Summary | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch('/api/water-quality')
                const data = await res.json()
                setWaterData(data.data || [])
                setSummary(data.summary)
            } catch (error) {
                console.error('Failed to fetch water data:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'unsafe':
                return 'bg-red-100 text-red-700 border-red-300'
            case 'caution':
                return 'bg-amber-100 text-amber-700 border-amber-300'
            default:
                return 'bg-emerald-100 text-emerald-700 border-emerald-300'
        }
    }

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'unsafe': return 'Tidak Aman'
            case 'caution': return 'Perlu Perhatian'
            default: return 'Aman'
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'unsafe':
                return <AlertTriangle className="w-5 h-5 text-red-600" />
            case 'caution':
                return <Activity className="w-5 h-5 text-amber-600" />
            default:
                return <CheckCircle className="w-5 h-5 text-emerald-600" />
        }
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

    // Get latest data per region
    const latestByRegion = waterData.reduce((acc, item) => {
        if (!acc[item.region.code] || new Date(item.date) > new Date(acc[item.region.code].date)) {
            acc[item.region.code] = item
        }
        return acc
    }, {} as Record<string, WaterData>)

    const regionList = Object.values(latestByRegion)

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50/30 to-cyan-50/50">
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
                            <Droplets className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-bold text-white">Monitoring Kualitas Air</h1>
                            <p className="text-emerald-100">Pantau keamanan air bersih di seluruh wilayah</p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <Card className="relative overflow-hidden group hover:-translate-y-1 transition-all">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/5" />
                        <CardContent className="p-6 relative">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Wilayah Dipantau</p>
                                    <p className="text-3xl font-bold text-slate-900">{summary?.regionsMonitored || 0}</p>
                                </div>
                                <div className="p-3 rounded-xl bg-blue-100">
                                    <MapPin className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden group hover:-translate-y-1 transition-all">
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-green-500/5" />
                        <CardContent className="p-6 relative">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Status Aman</p>
                                    <p className="text-3xl font-bold text-emerald-600">{summary?.safeRegions || 0}</p>
                                </div>
                                <div className="p-3 rounded-xl bg-emerald-100">
                                    <CheckCircle className="w-6 h-6 text-emerald-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden group hover:-translate-y-1 transition-all">
                        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-yellow-500/5" />
                        <CardContent className="p-6 relative">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Perlu Perhatian</p>
                                    <p className="text-3xl font-bold text-amber-600">{summary?.cautionRegions || 0}</p>
                                </div>
                                <div className="p-3 rounded-xl bg-amber-100">
                                    <Activity className="w-6 h-6 text-amber-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden group hover:-translate-y-1 transition-all">
                        <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-rose-500/5" />
                        <CardContent className="p-6 relative">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Tidak Aman</p>
                                    <p className="text-3xl font-bold text-red-600">{summary?.unsafeRegions || 0}</p>
                                </div>
                                <div className="p-3 rounded-xl bg-red-100">
                                    <AlertTriangle className="w-6 h-6 text-red-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Water Quality by Region */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {regionList.map((data) => (
                        <Card key={data.id} className="relative overflow-hidden group hover:-translate-y-1 transition-all">
                            <div className={`absolute top-0 left-0 right-0 h-1 ${data.safetyStatus === 'safe' ? 'bg-emerald-500' : data.safetyStatus === 'caution' ? 'bg-amber-500' : 'bg-red-500'}`} />
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <h3 className="font-semibold text-lg">{data.region.name}</h3>
                                    {getStatusIcon(data.safetyStatus)}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border mb-4 ${getStatusStyle(data.safetyStatus)}`}>
                                    {getStatusLabel(data.safetyStatus)}
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-600 flex items-center gap-2">
                                            <Beaker className="w-4 h-4" />
                                            pH Level
                                        </span>
                                        <span className={`font-mono ${data.phLevel >= 6.5 && data.phLevel <= 8.5 ? 'text-emerald-600' : 'text-red-600'}`}>
                                            {data.phLevel.toFixed(1)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-600">Kekeruhan (NTU)</span>
                                        <span className={`font-mono ${data.turbidity < 5 ? 'text-emerald-600' : 'text-amber-600'}`}>
                                            {data.turbidity.toFixed(1)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-600">Oksigen Terlarut</span>
                                        <span className={`font-mono ${data.dissolvedOxygen > 6 ? 'text-emerald-600' : 'text-amber-600'}`}>
                                            {data.dissolvedOxygen.toFixed(1)} mg/L
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-600">Coliform</span>
                                        <span className={`font-mono ${data.coliformCount === 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                            {data.coliformCount} CFU
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                                    <span>Diperbarui: {new Date(data.date).toLocaleDateString('id-ID')}</span>
                                    <span>{data.region.code}</span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </main>

            <Footer />
        </div>
    )
}
