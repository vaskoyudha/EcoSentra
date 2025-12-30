'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import {
    Search,
    Clock,
    CheckCircle,
    XCircle,
    AlertCircle,
    Loader2,
    MapPin,
    Calendar,
    Tag,
    FileText
} from 'lucide-react'
import { format } from 'date-fns'
import { id as localeId } from 'date-fns/locale'

interface ReportStatus {
    id: number
    category: string
    description: string
    photoUrl: string | null
    status: 'pending' | 'approved' | 'rejected'
    region: string
    regionCode: string
    createdAt: string
    verifiedAt: string | null
}

const categoryLabels: Record<string, string> = {
    sampah: 'Sampah',
    udara: 'Polusi Udara',
    air: 'Pencemaran Air',
    banjir: 'Banjir / Genangan',
    kebisingan: 'Kebisingan',
    penghijauan: 'Penghijauan',
}

const statusConfig = {
    pending: {
        label: 'Menunggu Verifikasi',
        color: 'text-amber-600 bg-amber-50 border-amber-200',
        icon: Clock,
    },
    approved: {
        label: 'Disetujui',
        color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
        icon: CheckCircle,
    },
    rejected: {
        label: 'Ditolak',
        color: 'text-red-600 bg-red-50 border-red-200',
        icon: XCircle,
    },
}

function ReportStatusContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [inputId, setInputId] = useState('')
    const [report, setReport] = useState<ReportStatus | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [searched, setSearched] = useState(false)

    // Auto-search if ID is in URL query
    useEffect(() => {
        const queryId = searchParams.get('id')
        if (queryId) {
            setInputId(queryId)
            handleSearch(queryId)
        }
    }, [searchParams])

    const handleSearch = async (searchId?: string) => {
        const id = searchId || inputId
        if (!id.trim()) {
            setError('Masukkan ID laporan')
            return
        }

        setLoading(true)
        setError('')
        setReport(null)
        setSearched(true)

        try {
            const res = await fetch(`/api/reports/status?id=${id}`)
            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || 'Laporan tidak ditemukan')
            }

            setReport(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        handleSearch()
    }

    const StatusBadge = ({ status }: { status: 'pending' | 'approved' | 'rejected' }) => {
        const config = statusConfig[status]
        const Icon = config.icon
        return (
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${config.color}`}>
                <Icon className="w-5 h-5" />
                <span className="font-medium">{config.label}</span>
            </div>
        )
    }

    return (
        <>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">Cek Status Laporan</h1>
                <p className="text-slate-600 mt-1">
                    Masukkan ID laporan untuk melihat status verifikasi
                </p>
            </div>

            {/* Search Form */}
            <Card className="mb-6">
                <CardContent className="py-6">
                    <form onSubmit={handleSubmit} className="flex gap-3">
                        <div className="flex-1">
                            <Input
                                id="report-id"
                                type="text"
                                placeholder="Masukkan ID laporan (contoh: 123)"
                                value={inputId}
                                onChange={(e) => setInputId(e.target.value)}
                                className="text-lg"
                            />
                        </div>
                        <Button type="submit" disabled={loading}>
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <Search className="w-5 h-5 mr-2" />
                                    Cari
                                </>
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Error State */}
            {error && (
                <Card className="mb-6 border-red-200 bg-red-50">
                    <CardContent className="py-6">
                        <div className="flex items-center gap-3 text-red-600">
                            <AlertCircle className="w-6 h-6" />
                            <p className="font-medium">{error}</p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Result */}
            {report && (
                <Card>
                    <CardHeader className="border-b">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">Laporan</p>
                                <p className="text-2xl font-mono font-bold text-slate-900">#{report.id}</p>
                            </div>
                            <StatusBadge status={report.status} />
                        </div>
                    </CardHeader>
                    <CardContent className="py-6 space-y-4">
                        {/* Category */}
                        <div className="flex items-start gap-3">
                            <Tag className="w-5 h-5 text-slate-400 mt-0.5" />
                            <div>
                                <p className="text-sm text-slate-500">Kategori</p>
                                <p className="font-medium text-slate-900">
                                    {categoryLabels[report.category] || report.category}
                                </p>
                            </div>
                        </div>

                        {/* Region */}
                        <div className="flex items-start gap-3">
                            <MapPin className="w-5 h-5 text-slate-400 mt-0.5" />
                            <div>
                                <p className="text-sm text-slate-500">Wilayah</p>
                                <p className="font-medium text-slate-900">{report.region}</p>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="flex items-start gap-3">
                            <FileText className="w-5 h-5 text-slate-400 mt-0.5" />
                            <div>
                                <p className="text-sm text-slate-500">Deskripsi</p>
                                <p className="text-slate-900">{report.description}</p>
                            </div>
                        </div>

                        {/* Photo */}
                        {report.photoUrl && (
                            <div className="border rounded-lg overflow-hidden">
                                <img
                                    src={report.photoUrl}
                                    alt="Bukti laporan"
                                    className="w-full h-64 object-cover"
                                />
                            </div>
                        )}

                        {/* Timestamps */}
                        <div className="flex items-start gap-3">
                            <Calendar className="w-5 h-5 text-slate-400 mt-0.5" />
                            <div>
                                <p className="text-sm text-slate-500">Waktu Laporan</p>
                                <p className="font-medium text-slate-900">
                                    {format(new Date(report.createdAt), 'dd MMMM yyyy, HH:mm', { locale: localeId })}
                                </p>
                                {report.verifiedAt && (
                                    <p className="text-sm text-slate-500 mt-1">
                                        Diverifikasi: {format(new Date(report.verifiedAt), 'dd MMMM yyyy, HH:mm', { locale: localeId })}
                                    </p>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Empty State */}
            {searched && !loading && !report && !error && (
                <Card>
                    <CardContent className="py-12 text-center">
                        <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                        <p className="text-slate-500">Laporan tidak ditemukan</p>
                    </CardContent>
                </Card>
            )}

            {/* Back Link */}
            <div className="mt-6 text-center">
                <Button variant="outline" onClick={() => router.push('/lapor')}>
                    Buat Laporan Baru
                </Button>
            </div>
        </>
    )
}

export default function ReportStatusPage() {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />

            <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                <Suspense fallback={
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
                    </div>
                }>
                    <ReportStatusContent />
                </Suspense>
            </main>

            <Footer />
        </div>
    )
}

