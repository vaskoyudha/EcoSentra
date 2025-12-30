'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { ClipboardCheck, Factory, Building2, ShoppingBag, CheckCircle, XCircle, Loader2, TrendingUp, AlertTriangle } from 'lucide-react'

interface ComplianceRecord {
    id: number
    region: { id: number; code: string; name: string }
    facilityName: string
    facilityType: string
    assessmentDate: string
    airEmissionCompliant: boolean
    wasteDisposalCompliant: boolean
    waterDischargeCompliant: boolean
    noiseCompliant: boolean
    overallCompliant: boolean
    complianceScore: number
    violations: string[]
}

interface Summary {
    total: number
    compliant: number
    nonCompliant: number
    complianceRate: string
    avgScore: number
    byType: { industri: number; komersial: number; publik: number }
}

export default function KepatuhanPage() {
    const [records, setRecords] = useState<ComplianceRecord[]>([])
    const [summary, setSummary] = useState<Summary | null>(null)
    const [loading, setLoading] = useState(true)
    const [filterType, setFilterType] = useState<string>('')

    useEffect(() => {
        async function fetchData() {
            try {
                const url = filterType ? `/api/compliance?type=${filterType}` : '/api/compliance'
                const res = await fetch(url)
                const data = await res.json()
                setRecords(data.records || [])
                setSummary(data.summary)
            } catch (error) {
                console.error('Failed to fetch:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [filterType])

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'industri': return Factory
            case 'komersial': return ShoppingBag
            default: return Building2
        }
    }

    const getTypeLabel = (type: string) => {
        switch (type) {
            case 'industri': return 'Industri'
            case 'komersial': return 'Komersial'
            default: return 'Publik'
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
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30">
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
                            <ClipboardCheck className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-bold text-white">Kepatuhan Lingkungan</h1>
                            <p className="text-emerald-100">Tracking kepatuhan fasilitas terhadap standar lingkungan</p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Compliance Rate Card */}
                <Card className="mb-8 overflow-hidden">
                    <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white p-8">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                            <div>
                                <h2 className="text-xl font-semibold mb-2">Tingkat Kepatuhan</h2>
                                <p className="text-indigo-200">{summary?.total || 0} fasilitas terpantau</p>
                            </div>
                            <div className="text-center">
                                <div className="relative w-32 h-32">
                                    <svg className="w-full h-full transform -rotate-90">
                                        <circle cx="64" cy="64" r="56" stroke="rgba(255,255,255,0.2)" strokeWidth="12" fill="none" />
                                        <circle
                                            cx="64" cy="64" r="56"
                                            stroke="white"
                                            strokeWidth="12"
                                            fill="none"
                                            strokeLinecap="round"
                                            strokeDasharray={`${parseFloat(summary?.complianceRate || '0') * 3.52} 352`}
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="text-3xl font-bold">{summary?.complianceRate || 0}%</span>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-center">
                                <div className="bg-white/10 rounded-lg p-4">
                                    <p className="text-3xl font-bold text-emerald-300">{summary?.compliant || 0}</p>
                                    <p className="text-sm text-indigo-200">Patuh</p>
                                </div>
                                <div className="bg-white/10 rounded-lg p-4">
                                    <p className="text-3xl font-bold text-red-300">{summary?.nonCompliant || 0}</p>
                                    <p className="text-sm text-indigo-200">Tidak Patuh</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Filter by Type */}
                <div className="flex gap-2 mb-6">
                    {['', 'industri', 'komersial', 'publik'].map((type) => (
                        <button
                            key={type}
                            onClick={() => setFilterType(type)}
                            className={`px-4 py-2 rounded-lg font-medium transition-all ${filterType === type ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                        >
                            {type === '' ? 'Semua' : getTypeLabel(type)} ({type === '' ? summary?.total : summary?.byType[type as keyof typeof summary.byType] || 0})
                        </button>
                    ))}
                </div>

                {/* Records Table */}
                <Card>
                    <CardHeader>
                        <h2 className="text-lg font-semibold">Data Kepatuhan Fasilitas</h2>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-200">
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Fasilitas</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Wilayah</th>
                                        <th className="text-center py-3 px-4 text-sm font-medium text-slate-600">Emisi</th>
                                        <th className="text-center py-3 px-4 text-sm font-medium text-slate-600">Limbah</th>
                                        <th className="text-center py-3 px-4 text-sm font-medium text-slate-600">Air</th>
                                        <th className="text-center py-3 px-4 text-sm font-medium text-slate-600">Bising</th>
                                        <th className="text-center py-3 px-4 text-sm font-medium text-slate-600">Skor</th>
                                        <th className="text-center py-3 px-4 text-sm font-medium text-slate-600">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {records.map((record) => {
                                        const TypeIcon = getTypeIcon(record.facilityType)
                                        return (
                                            <tr key={record.id} className="border-b border-slate-100 hover:bg-slate-50">
                                                <td className="py-3 px-4">
                                                    <div className="flex items-center gap-2">
                                                        <TypeIcon className="w-4 h-4 text-slate-400" />
                                                        <div>
                                                            <p className="font-medium">{record.facilityName}</p>
                                                            <p className="text-xs text-slate-500">{getTypeLabel(record.facilityType)}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 text-sm text-slate-600">{record.region.name}</td>
                                                <td className="py-3 px-4 text-center">
                                                    {record.airEmissionCompliant ? (
                                                        <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" />
                                                    ) : (
                                                        <XCircle className="w-5 h-5 text-red-500 mx-auto" />
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    {record.wasteDisposalCompliant ? (
                                                        <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" />
                                                    ) : (
                                                        <XCircle className="w-5 h-5 text-red-500 mx-auto" />
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    {record.waterDischargeCompliant ? (
                                                        <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" />
                                                    ) : (
                                                        <XCircle className="w-5 h-5 text-red-500 mx-auto" />
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    {record.noiseCompliant ? (
                                                        <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" />
                                                    ) : (
                                                        <XCircle className="w-5 h-5 text-red-500 mx-auto" />
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    <span className={`font-bold ${record.complianceScore >= 70 ? 'text-emerald-600' : record.complianceScore >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                                                        {record.complianceScore.toFixed(0)}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${record.overallCompliant ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                                        {record.overallCompliant ? 'Patuh' : 'Tidak Patuh'}
                                                    </span>
                                                </td>
                                            </tr>
                                        )
                                    })}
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
