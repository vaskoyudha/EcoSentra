'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Bell, Wind, AlertTriangle, CheckCircle, Loader2, MapPin, Clock } from 'lucide-react'

interface Alert {
    id: number
    region: { id: number; code: string; name: string }
    alertLevel: string
    pm25Value: number
    pm10Value: number
    aqiValue: number
    triggerReason: string
    recommendations: string[]
    isActive: boolean
    createdAt: string
}

export default function AlertPage() {
    const [alerts, setAlerts] = useState<Alert[]>([])
    const [activeCount, setActiveCount] = useState(0)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchAlerts() {
            try {
                const res = await fetch('/api/air-alerts')
                const data = await res.json()
                setAlerts(data.alerts || [])
                setActiveCount(data.activeCount || 0)
            } catch (error) {
                console.error('Failed to fetch alerts:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchAlerts()
    }, [])

    const getLevelStyle = (level: string) => {
        switch (level) {
            case 'emergency':
                return 'bg-gradient-to-r from-red-600 to-red-700 text-white animate-pulse'
            case 'danger':
                return 'bg-gradient-to-r from-orange-500 to-red-500 text-white'
            case 'warning':
                return 'bg-gradient-to-r from-amber-400 to-orange-500 text-white'
            default:
                return 'bg-slate-200 text-slate-700'
        }
    }

    const getLevelIcon = (level: string) => {
        switch (level) {
            case 'emergency':
            case 'danger':
                return <AlertTriangle className="w-6 h-6" />
            case 'warning':
                return <Bell className="w-6 h-6" />
            default:
                return <CheckCircle className="w-6 h-6" />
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
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-amber-50/30 to-orange-50/30">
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
                            <Bell className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-bold text-white">Alert Kualitas Udara</h1>
                            <p className="text-emerald-100">Peringatan paparan udara buruk berbasis lokasi</p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Active Alert Banner */}
                {activeCount > 0 && (
                    <div className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-xl shadow-red-500/30">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center animate-pulse">
                                    <AlertTriangle className="w-8 h-8" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold">{activeCount} Alert Aktif</h2>
                                    <p className="text-white/80">Beberapa wilayah mengalami kualitas udara buruk</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-white/70">Terakhir diperbarui</p>
                                <p className="font-medium">{new Date().toLocaleTimeString('id-ID')}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* No Active Alerts */}
                {activeCount === 0 && (
                    <div className="mb-8 p-8 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-xl shadow-emerald-500/30 text-center">
                        <CheckCircle className="w-16 h-16 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold mb-2">Tidak Ada Alert Aktif</h2>
                        <p className="text-white/80">Kualitas udara di semua wilayah dalam kondisi aman</p>
                    </div>
                )}

                {/* Recommendations Card */}
                <Card className="mb-8">
                    <CardHeader>
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <Wind className="w-5 h-5 text-blue-500" />
                            Rekomendasi Aktivitas
                        </h2>
                    </CardHeader>
                    <CardContent>
                        <div className="grid md:grid-cols-3 gap-4">
                            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                                <h3 className="font-semibold text-emerald-800 mb-2">AQI 0-50 (Baik)</h3>
                                <p className="text-sm text-emerald-700">Aktivitas luar ruang aman untuk semua orang</p>
                            </div>
                            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                                <h3 className="font-semibold text-amber-800 mb-2">AQI 51-100 (Sedang)</h3>
                                <p className="text-sm text-amber-700">Batasi aktivitas berat di luar ruang</p>
                            </div>
                            <div className="p-4 rounded-xl bg-red-50 border border-red-200">
                                <h3 className="font-semibold text-red-800 mb-2">AQI &gt;100 (Tidak Sehat)</h3>
                                <p className="text-sm text-red-700">Hindari aktivitas luar ruang, gunakan masker</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Alerts List */}
                <Card>
                    <CardHeader>
                        <h2 className="text-lg font-semibold">Riwayat Alert</h2>
                    </CardHeader>
                    <CardContent>
                        {alerts.length === 0 ? (
                            <p className="text-center text-slate-500 py-8">Belum ada alert tercatat</p>
                        ) : (
                            <div className="space-y-4">
                                {alerts.map((alert) => (
                                    <div
                                        key={alert.id}
                                        className={`p-4 rounded-xl border ${alert.isActive ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-slate-50'}`}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-start gap-3">
                                                <div className={`p-2 rounded-lg ${getLevelStyle(alert.alertLevel)}`}>
                                                    {getLevelIcon(alert.alertLevel)}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="font-semibold">{alert.region.name}</span>
                                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getLevelStyle(alert.alertLevel)}`}>
                                                            {alert.alertLevel.toUpperCase()}
                                                        </span>
                                                        {alert.isActive && (
                                                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-600 text-white">
                                                                AKTIF
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-slate-600 mb-2">{alert.triggerReason}</p>
                                                    <div className="flex items-center gap-4 text-xs text-slate-500">
                                                        <span className="flex items-center gap-1">
                                                            <Wind className="w-3 h-3" />
                                                            AQI: {alert.aqiValue}
                                                        </span>
                                                        <span>PM2.5: {alert.pm25Value}</span>
                                                        <span>PM10: {alert.pm10Value}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right text-xs text-slate-500">
                                                <div className="flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {new Date(alert.createdAt).toLocaleString('id-ID')}
                                                </div>
                                                <div className="flex items-center gap-1 mt-1">
                                                    <MapPin className="w-3 h-3" />
                                                    {alert.region.code}
                                                </div>
                                            </div>
                                        </div>
                                        {alert.recommendations && alert.recommendations.length > 0 && (
                                            <div className="mt-3 pt-3 border-t border-slate-200">
                                                <p className="text-xs font-medium text-slate-600 mb-1">Rekomendasi:</p>
                                                <ul className="text-xs text-slate-600 space-y-1">
                                                    {alert.recommendations.map((rec, idx) => (
                                                        <li key={idx}>• {rec}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </main>

            <Footer />
        </div>
    )
}
