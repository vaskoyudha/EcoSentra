'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import {
    Shield,
    Loader2,
    CheckCircle,
    XCircle,
    Clock,
    MapPin,
    Filter
} from 'lucide-react'

interface Report {
    id: number
    category: string
    description: string
    latitude: number
    longitude: number
    status: string
    createdAt: string
    region: { name: string }
}

const categoryLabels: Record<string, string> = {
    sampah: 'Sampah',
    udara: 'Polusi Udara',
    air: 'Pencemaran Air',
    banjir: 'Banjir',
    kebisingan: 'Kebisingan',
    penghijauan: 'Penghijauan',
}

export default function AdminContent() {
    const [reports, setReports] = useState<Report[]>([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState('pending')
    const [processing, setProcessing] = useState<number | null>(null)
    const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0 })

    useEffect(() => {
        fetchReports()
    }, [statusFilter])

    async function fetchReports() {
        setLoading(true)
        try {
            const res = await fetch(`/api/reports?status=${statusFilter}&limit=50`)
            const data = await res.json()
            setReports(data.reports || [])

            // Fetch stats
            const [pendingRes, approvedRes, rejectedRes] = await Promise.all([
                fetch('/api/reports?status=pending&limit=1').then(r => r.json()),
                fetch('/api/reports?status=approved&limit=1').then(r => r.json()),
                fetch('/api/reports?status=rejected&limit=1').then(r => r.json()),
            ])

            setStats({
                pending: pendingRes.pagination?.total || 0,
                approved: approvedRes.pagination?.total || 0,
                rejected: rejectedRes.pagination?.total || 0,
            })
        } catch (error) {
            console.error('Failed to fetch reports:', error)
        } finally {
            setLoading(false)
        }
    }

    async function handleUpdateStatus(reportId: number, newStatus: 'approved' | 'rejected') {
        setProcessing(reportId)
        try {
            const res = await fetch(`/api/reports/${reportId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            })

            if (res.ok) {
                // Remove from list or refresh
                setReports(prev => prev.filter(r => r.id !== reportId))
                setStats(prev => ({
                    ...prev,
                    pending: prev.pending - 1,
                    [newStatus]: prev[newStatus] + 1,
                }))
            }
        } catch (error) {
            console.error('Failed to update report:', error)
        } finally {
            setProcessing(null)
        }
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />

            <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center">
                        <Shield className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Admin Panel</h1>
                        <p className="text-slate-600">Moderasi laporan warga</p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <Card
                        className={`cursor-pointer transition-all ${statusFilter === 'pending' ? 'ring-2 ring-amber-500' : ''}`}
                        onClick={() => setStatusFilter('pending')}
                    >
                        <CardContent className="py-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                                    <Clock className="w-5 h-5 text-amber-600" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold">{stats.pending}</p>
                                    <p className="text-sm text-slate-600">Menunggu</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card
                        className={`cursor-pointer transition-all ${statusFilter === 'approved' ? 'ring-2 ring-emerald-500' : ''}`}
                        onClick={() => setStatusFilter('approved')}
                    >
                        <CardContent className="py-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold">{stats.approved}</p>
                                    <p className="text-sm text-slate-600">Disetujui</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card
                        className={`cursor-pointer transition-all ${statusFilter === 'rejected' ? 'ring-2 ring-red-500' : ''}`}
                        onClick={() => setStatusFilter('rejected')}
                    >
                        <CardContent className="py-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                                    <XCircle className="w-5 h-5 text-red-600" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold">{stats.rejected}</p>
                                    <p className="text-sm text-slate-600">Ditolak</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Reports List */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Filter className="w-4 h-4 text-slate-600" />
                                <span className="font-medium">
                                    Laporan {statusFilter === 'pending' ? 'Menunggu Verifikasi' :
                                        statusFilter === 'approved' ? 'Disetujui' : 'Ditolak'}
                                </span>
                            </div>
                            <Button variant="ghost" size="sm" onClick={fetchReports}>
                                Refresh
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
                            </div>
                        ) : reports.length === 0 ? (
                            <div className="text-center py-12 text-slate-500">
                                Tidak ada laporan dengan status ini
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {reports.map((report) => (
                                    <div
                                        key={report.id}
                                        className="p-4 bg-slate-50 rounded-xl border border-slate-200"
                                    >
                                        <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="font-semibold">
                                                        {categoryLabels[report.category] || report.category}
                                                    </span>
                                                    <StatusBadge status={report.status} />
                                                </div>
                                                <p className="text-slate-600 text-sm mb-3">
                                                    {report.description}
                                                </p>
                                                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                                                    <div className="flex items-center gap-1">
                                                        <MapPin className="w-3 h-3" />
                                                        {report.region.name}
                                                    </div>
                                                    <div>
                                                        {new Date(report.createdAt).toLocaleString('id-ID')}
                                                    </div>
                                                    <div>
                                                        Koordinat: {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
                                                    </div>
                                                </div>
                                            </div>

                                            {statusFilter === 'pending' && (
                                                <div className="flex gap-2 lg:flex-col">
                                                    <Button
                                                        size="sm"
                                                        onClick={() => handleUpdateStatus(report.id, 'approved')}
                                                        disabled={processing === report.id}
                                                    >
                                                        {processing === report.id ? (
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                        ) : (
                                                            <>
                                                                <CheckCircle className="w-4 h-4 mr-1" />
                                                                Setujui
                                                            </>
                                                        )}
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="danger"
                                                        onClick={() => handleUpdateStatus(report.id, 'rejected')}
                                                        disabled={processing === report.id}
                                                    >
                                                        {processing === report.id ? (
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                        ) : (
                                                            <>
                                                                <XCircle className="w-4 h-4 mr-1" />
                                                                Tolak
                                                            </>
                                                        )}
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Info Note */}
                <div className="mt-6 text-sm text-slate-500">
                    <p>
                        <strong>Catatan:</strong> Laporan yang disetujui akan tampil di peta publik.
                        Pastikan laporan valid dan tidak mengandung informasi sensitif sebelum menyetujui.
                    </p>
                </div>
            </main>

            <Footer />
        </div>
    )
}
