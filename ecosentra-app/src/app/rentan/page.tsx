'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Users, Baby, Heart, School, Building2, ShieldAlert, Loader2, AlertTriangle, CheckCircle } from 'lucide-react'

interface VulnerableZone {
    id: number
    region: { id: number; code: string; name: string }
    childPopulation: number
    elderlyPopulation: number
    schoolCount: number
    healthFacilityCount: number
    riskExposureScore: number
    protectionLevel: string
    recommendations: string[]
    totalVulnerable: number
}

interface Summary {
    totalRegions: number
    totalChildren: number
    totalElderly: number
    criticalZones: number
    avgRiskScore: number
}

export default function RentanPage() {
    const [zones, setZones] = useState<VulnerableZone[]>([])
    const [summary, setSummary] = useState<Summary | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch('/api/vulnerable-zones')
                const data = await res.json()
                setZones(data.zones || [])
                setSummary(data.summary)
            } catch (error) {
                console.error('Failed to fetch:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const getProtectionStyle = (level: string) => {
        switch (level) {
            case 'adequate':
                return { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-300', label: 'Memadai', icon: CheckCircle }
            case 'needs_improvement':
                return { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-300', label: 'Perlu Perbaikan', icon: AlertTriangle }
            default:
                return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300', label: 'Kritis', icon: ShieldAlert }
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
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-pink-50/30 to-rose-50/30">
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
                            <Users className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-bold text-white">Perlindungan Kelompok Rentan</h1>
                            <p className="text-emerald-100">Identifikasi dan proteksi anak-anak, lansia, dan fasilitas sensitif</p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Summary Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <Card className="bg-gradient-to-br from-pink-500 to-rose-600 text-white border-0">
                        <CardContent className="p-6">
                            <Baby className="w-8 h-8 text-pink-200 mb-2" />
                            <p className="text-pink-100 text-sm">Populasi Anak</p>
                            <p className="text-2xl font-bold">{(summary?.totalChildren || 0).toLocaleString()}</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white border-0">
                        <CardContent className="p-6">
                            <Heart className="w-8 h-8 text-purple-200 mb-2" />
                            <p className="text-purple-100 text-sm">Populasi Lansia</p>
                            <p className="text-2xl font-bold">{(summary?.totalElderly || 0).toLocaleString()}</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white border-0">
                        <CardContent className="p-6">
                            <ShieldAlert className="w-8 h-8 text-blue-200 mb-2" />
                            <p className="text-blue-100 text-sm">Rata-rata Risiko</p>
                            <p className="text-2xl font-bold">{summary?.avgRiskScore.toFixed(0) || 0}</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-red-500 to-rose-600 text-white border-0">
                        <CardContent className="p-6">
                            <AlertTriangle className="w-8 h-8 text-red-200 mb-2" />
                            <p className="text-red-100 text-sm">Zona Kritis</p>
                            <p className="text-2xl font-bold">{summary?.criticalZones || 0}</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Zones Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                    {zones.map((zone) => {
                        const style = getProtectionStyle(zone.protectionLevel)
                        const IconComponent = style.icon

                        return (
                            <Card key={zone.id} className="overflow-hidden">
                                <div className={`${style.bg} ${style.text} p-4 border-b ${style.border}`}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="font-bold text-lg">{zone.region.name}</h3>
                                            <span className="text-sm opacity-80">{style.label}</span>
                                        </div>
                                        <IconComponent className="w-8 h-8" />
                                    </div>
                                </div>

                                <CardContent className="p-6">
                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div className="text-center p-3 bg-pink-50 rounded-lg">
                                            <Baby className="w-5 h-5 mx-auto text-pink-500 mb-1" />
                                            <p className="text-lg font-bold text-slate-900">{zone.childPopulation.toLocaleString()}</p>
                                            <p className="text-xs text-slate-500">Anak (0-12 th)</p>
                                        </div>
                                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                                            <Heart className="w-5 h-5 mx-auto text-purple-500 mb-1" />
                                            <p className="text-lg font-bold text-slate-900">{zone.elderlyPopulation.toLocaleString()}</p>
                                            <p className="text-xs text-slate-500">Lansia (60+ th)</p>
                                        </div>
                                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                                            <School className="w-5 h-5 mx-auto text-blue-500 mb-1" />
                                            <p className="text-lg font-bold text-slate-900">{zone.schoolCount}</p>
                                            <p className="text-xs text-slate-500">Sekolah</p>
                                        </div>
                                        <div className="text-center p-3 bg-emerald-50 rounded-lg">
                                            <Building2 className="w-5 h-5 mx-auto text-emerald-500 mb-1" />
                                            <p className="text-lg font-bold text-slate-900">{zone.healthFacilityCount}</p>
                                            <p className="text-xs text-slate-500">Faskes</p>
                                        </div>
                                    </div>

                                    {/* Risk Score Bar */}
                                    <div className="mb-4">
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-slate-600">Skor Paparan Risiko</span>
                                            <span className="font-medium">{zone.riskExposureScore.toFixed(0)}/100</span>
                                        </div>
                                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all ${zone.riskExposureScore > 60 ? 'bg-red-500' : zone.riskExposureScore > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                                style={{ width: `${zone.riskExposureScore}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Recommendations */}
                                    {zone.recommendations.length > 0 && (
                                        <div className={`p-3 rounded-lg ${style.bg}`}>
                                            <p className={`text-sm font-medium ${style.text} mb-2`}>Rekomendasi:</p>
                                            <ul className={`text-sm space-y-1 ${style.text}`}>
                                                {zone.recommendations.map((rec, idx) => (
                                                    <li key={idx}>• {rec}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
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
