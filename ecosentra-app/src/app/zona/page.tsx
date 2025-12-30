'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Home, Wind, Droplets, Trash2, TreePine, Loader2, CheckCircle, AlertTriangle, XCircle } from 'lucide-react'

interface Zone {
    id: number
    region: { id: number; code: string; name: string; latitude: number; longitude: number }
    airQualityScore: number
    waterQualityScore: number
    wasteManageScore: number
    greenSpaceScore: number
    overallScore: number
    zoneClass: string
}

interface Summary {
    total: number
    sehat: number
    rawan: number
    kritis: number
    avgScore: number
}

export default function ZonaPage() {
    const [zones, setZones] = useState<Zone[]>([])
    const [summary, setSummary] = useState<Summary | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch('/api/living-zones')
                const data = await res.json()
                setZones(data.zones || [])
                setSummary(data.summary)
            } catch (error) {
                console.error('Failed to fetch zones:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const getZoneStyle = (zoneClass: string) => {
        switch (zoneClass) {
            case 'sehat':
                return {
                    bg: 'bg-gradient-to-br from-emerald-500 to-green-600',
                    text: 'text-white',
                    icon: <CheckCircle className="w-8 h-8" />,
                    label: 'Zona Sehat'
                }
            case 'rawan':
                return {
                    bg: 'bg-gradient-to-br from-amber-500 to-orange-600',
                    text: 'text-white',
                    icon: <AlertTriangle className="w-8 h-8" />,
                    label: 'Zona Rawan'
                }
            default:
                return {
                    bg: 'bg-gradient-to-br from-red-500 to-rose-600',
                    text: 'text-white',
                    icon: <XCircle className="w-8 h-8" />,
                    label: 'Zona Kritis'
                }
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

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-emerald-50/30 to-teal-50/30">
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
                            <Home className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-bold text-white">Pemetaan Zona Sehat</h1>
                            <p className="text-emerald-100">Klasifikasi wilayah berdasarkan kelayakan lingkungan hidup</p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Summary Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                    <Card className="bg-gradient-to-br from-emerald-500 to-green-600 text-white border-0 shadow-xl shadow-emerald-500/30">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-emerald-100 text-sm mb-1">Zona Sehat</p>
                                    <p className="text-4xl font-bold">{summary?.sehat || 0}</p>
                                    <p className="text-emerald-100 text-sm mt-1">wilayah layak huni</p>
                                </div>
                                <CheckCircle className="w-12 h-12 text-emerald-200" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0 shadow-xl shadow-amber-500/30">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-amber-100 text-sm mb-1">Zona Rawan</p>
                                    <p className="text-4xl font-bold">{summary?.rawan || 0}</p>
                                    <p className="text-amber-100 text-sm mt-1">perlu perhatian</p>
                                </div>
                                <AlertTriangle className="w-12 h-12 text-amber-200" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-red-500 to-rose-600 text-white border-0 shadow-xl shadow-red-500/30">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-red-100 text-sm mb-1">Zona Kritis</p>
                                    <p className="text-4xl font-bold">{summary?.kritis || 0}</p>
                                    <p className="text-red-100 text-sm mt-1">perlu tindakan segera</p>
                                </div>
                                <XCircle className="w-12 h-12 text-red-200" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Zone Cards Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {zones.map((zone) => {
                        const style = getZoneStyle(zone.zoneClass)
                        return (
                            <Card key={zone.id} className="overflow-hidden group hover:-translate-y-2 transition-all duration-300">
                                <div className={`${style.bg} p-4 ${style.text}`}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="font-bold text-lg">{zone.region.name}</h3>
                                            <span className="text-sm opacity-80">{style.label}</span>
                                        </div>
                                        {style.icon}
                                    </div>
                                    <div className="mt-4 flex items-end justify-between">
                                        <div>
                                            <p className="text-xs opacity-70">Skor Keseluruhan</p>
                                            <p className="text-3xl font-bold">{zone.overallScore.toFixed(0)}</p>
                                        </div>
                                        <div className="text-right text-xs opacity-70">
                                            <p>/100</p>
                                        </div>
                                    </div>
                                </div>

                                <CardContent className="p-4">
                                    <div className="space-y-3">
                                        <div>
                                            <div className="flex items-center justify-between text-sm mb-1">
                                                <span className="flex items-center gap-2 text-slate-600">
                                                    <Wind className="w-4 h-4 text-blue-500" />
                                                    Kualitas Udara
                                                </span>
                                                <span className="font-medium">{zone.airQualityScore.toFixed(0)}</span>
                                            </div>
                                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all"
                                                    style={{ width: `${zone.airQualityScore}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between text-sm mb-1">
                                                <span className="flex items-center gap-2 text-slate-600">
                                                    <Droplets className="w-4 h-4 text-cyan-500" />
                                                    Kualitas Air
                                                </span>
                                                <span className="font-medium">{zone.waterQualityScore.toFixed(0)}</span>
                                            </div>
                                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-cyan-400 to-cyan-600 rounded-full transition-all"
                                                    style={{ width: `${zone.waterQualityScore}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between text-sm mb-1">
                                                <span className="flex items-center gap-2 text-slate-600">
                                                    <Trash2 className="w-4 h-4 text-amber-500" />
                                                    Pengelolaan Sampah
                                                </span>
                                                <span className="font-medium">{zone.wasteManageScore.toFixed(0)}</span>
                                            </div>
                                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-amber-400 to-amber-600 rounded-full transition-all"
                                                    style={{ width: `${zone.wasteManageScore}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between text-sm mb-1">
                                                <span className="flex items-center gap-2 text-slate-600">
                                                    <TreePine className="w-4 h-4 text-emerald-500" />
                                                    Ruang Hijau
                                                </span>
                                                <span className="font-medium">{zone.greenSpaceScore.toFixed(0)}</span>
                                            </div>
                                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all"
                                                    style={{ width: `${zone.greenSpaceScore}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </main>

            <Footer />
        </div>
    )
}
