'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { TreePine, Target, ParkingCircle, TrendingUp, Loader2, MapPin, Leaf } from 'lucide-react'

interface GreenSpace {
    id: number
    region: { id: number; code: string; name: string }
    totalAreaHa: number
    greenAreaHa: number
    greenPercentage: number
    targetPercentage: number
    parkCount: number
    treeCount: number
    canopyCoverage: number
    recommendedAreaHa: number
    deficitHa: number
    deficitPercentage: number
    recommendation: string
}

interface Summary {
    totalRegions: number
    avgGreenPercentage: number
    belowTarget: number
    totalTrees: number
    totalParkCount: number
}

export default function RthPage() {
    const [greenSpaces, setGreenSpaces] = useState<GreenSpace[]>([])
    const [summary, setSummary] = useState<Summary | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch('/api/green-spaces')
                const data = await res.json()
                setGreenSpaces(data.greenSpaces || [])
                setSummary(data.summary)
            } catch (error) {
                console.error('Failed to fetch:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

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
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-green-50/40 to-emerald-50/40">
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
                            <TreePine className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-bold text-white">Optimasi Ruang Hijau (RTH)</h1>
                            <p className="text-emerald-100">Analisis dan rekomendasi penambahan ruang terbuka hijau</p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Summary Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-0">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-3">
                                <Target className="w-8 h-8 text-green-200" />
                                <div>
                                    <p className="text-green-100 text-sm">Rata-rata RTH</p>
                                    <p className="text-2xl font-bold">{summary?.avgGreenPercentage.toFixed(1) || 0}%</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-amber-500 to-orange-500 text-white border-0">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-3">
                                <TrendingUp className="w-8 h-8 text-amber-200" />
                                <div>
                                    <p className="text-amber-100 text-sm">Di Bawah Target</p>
                                    <p className="text-2xl font-bold">{summary?.belowTarget || 0} wilayah</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white border-0">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-3">
                                <Leaf className="w-8 h-8 text-teal-200" />
                                <div>
                                    <p className="text-teal-100 text-sm">Total Pohon</p>
                                    <p className="text-2xl font-bold">{(summary?.totalTrees || 0).toLocaleString()}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-3">
                                <ParkingCircle className="w-8 h-8 text-indigo-200" />
                                <div>
                                    <p className="text-indigo-100 text-sm">Total Taman</p>
                                    <p className="text-2xl font-bold">{summary?.totalParkCount || 0}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Target Info */}
                <div className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-green-100 to-emerald-100 border border-green-200">
                    <div className="flex items-center gap-3 mb-2">
                        <Target className="w-6 h-6 text-green-700" />
                        <h2 className="text-lg font-semibold text-green-900">Target RTH Nasional: 30%</h2>
                    </div>
                    <p className="text-green-800">
                        Sesuai UU No. 26 Tahun 2007 tentang Penataan Ruang, setiap kota wajib menyediakan RTH minimal 30% dari luas wilayah.
                    </p>
                </div>

                {/* Regional Data Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                    {greenSpaces.map((gs) => {
                        const progress = (gs.greenPercentage / gs.targetPercentage) * 100
                        const isAboveTarget = gs.greenPercentage >= gs.targetPercentage

                        return (
                            <Card key={gs.id} className="overflow-hidden">
                                <CardHeader className={`${isAboveTarget ? 'bg-emerald-50' : 'bg-amber-50'} pb-4`}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <MapPin className={`w-5 h-5 ${isAboveTarget ? 'text-emerald-600' : 'text-amber-600'}`} />
                                            <h3 className="font-semibold text-lg">{gs.region.name}</h3>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${isAboveTarget ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                            {gs.greenPercentage.toFixed(1)}%
                                        </span>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-6">
                                    {/* Progress Bar */}
                                    <div className="mb-4">
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-slate-600">Progress ke target 30%</span>
                                            <span className="font-medium">{Math.min(100, progress).toFixed(0)}%</span>
                                        </div>
                                        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all ${isAboveTarget ? 'bg-gradient-to-r from-emerald-400 to-green-500' : 'bg-gradient-to-r from-amber-400 to-orange-500'}`}
                                                style={{ width: `${Math.min(100, progress)}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Stats Grid */}
                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div className="text-center p-3 bg-slate-50 rounded-lg">
                                            <p className="text-2xl font-bold text-slate-900">{gs.greenAreaHa.toFixed(1)}</p>
                                            <p className="text-xs text-slate-500">Hektar RTH</p>
                                        </div>
                                        <div className="text-center p-3 bg-slate-50 rounded-lg">
                                            <p className="text-2xl font-bold text-slate-900">{gs.treeCount.toLocaleString()}</p>
                                            <p className="text-xs text-slate-500">Pohon</p>
                                        </div>
                                        <div className="text-center p-3 bg-slate-50 rounded-lg">
                                            <p className="text-2xl font-bold text-slate-900">{gs.parkCount}</p>
                                            <p className="text-xs text-slate-500">Taman</p>
                                        </div>
                                        <div className="text-center p-3 bg-slate-50 rounded-lg">
                                            <p className="text-2xl font-bold text-slate-900">{gs.canopyCoverage.toFixed(1)}%</p>
                                            <p className="text-xs text-slate-500">Tutupan Kanopi</p>
                                        </div>
                                    </div>

                                    {/* Recommendation */}
                                    <div className={`p-3 rounded-lg ${isAboveTarget ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                                        <p className="text-sm font-medium">{gs.recommendation}</p>
                                        {!isAboveTarget && (
                                            <p className="text-xs mt-1">Butuh tambahan {gs.deficitHa.toFixed(1)} Ha RTH</p>
                                        )}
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
