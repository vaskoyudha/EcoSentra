'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Siren, AlertTriangle, Phone, MapPin, Clock, ShieldAlert, Loader2, CheckCircle } from 'lucide-react'

interface EmergencyAlert {
    id: number
    region: { id: number; code: string; name: string; latitude: number; longitude: number }
    alertType: string
    severity: string
    title: string
    description: string
    latitude: number | null
    longitude: number | null
    affectedRadius: number | null
    emergencyActions: string[]
    contactInfo: string | null
    isActive: boolean
    createdAt: string
}

interface BySeverity {
    emergency: number
    critical: number
    warning: number
}

export default function DaruratPage() {
    const [alerts, setAlerts] = useState<EmergencyAlert[]>([])
    const [activeCount, setActiveCount] = useState(0)
    const [bySeverity, setBySeverity] = useState<BySeverity>({ emergency: 0, critical: 0, warning: 0 })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch('/api/emergency-alerts')
                const data = await res.json()
                setAlerts(data.alerts || [])
                setActiveCount(data.activeCount || 0)
                setBySeverity(data.bySeverity || { emergency: 0, critical: 0, warning: 0 })
            } catch (error) {
                console.error('Failed to fetch:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const getSeverityStyle = (severity: string) => {
        switch (severity) {
            case 'emergency':
                return 'bg-red-600 text-white animate-pulse'
            case 'critical':
                return 'bg-orange-500 text-white'
            default:
                return 'bg-amber-400 text-slate-900'
        }
    }

    const getTypeLabel = (type: string) => {
        const types: Record<string, string> = {
            'polusi_ekstrem': 'Polusi Ekstrem',
            'banjir': 'Banjir',
            'limbah_tumpah': 'Tumpahan Limbah',
            'kebakaran_hutan': 'Kebakaran Hutan'
        }
        return types[type] || type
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
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-red-50/20 to-orange-50/20">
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
                            <Siren className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-bold text-white">Respons Darurat Lingkungan</h1>
                            <p className="text-emerald-100">Sistem peringatan dan koordinasi keadaan darurat</p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Active Emergency Banner */}
                {activeCount > 0 ? (
                    <div className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-red-600 to-orange-600 text-white shadow-2xl shadow-red-500/40 animate-pulse">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                                <ShieldAlert className="w-10 h-10" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold">⚠️ {activeCount} Keadaan Darurat Aktif</h2>
                                <p className="text-white/80">Segera periksa detail dan ikuti instruksi keselamatan</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-xl">
                        <div className="flex items-center gap-4">
                            <CheckCircle className="w-12 h-12" />
                            <div>
                                <h2 className="text-2xl font-bold">Kondisi Aman</h2>
                                <p className="text-white/80">Tidak ada keadaan darurat lingkungan saat ini</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Emergency Stats */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    <Card className={`border-2 ${bySeverity.emergency > 0 ? 'border-red-300 bg-red-50' : 'border-slate-200'}`}>
                        <CardContent className="p-4 text-center">
                            <Siren className={`w-8 h-8 mx-auto mb-2 ${bySeverity.emergency > 0 ? 'text-red-600' : 'text-slate-400'}`} />
                            <p className={`text-3xl font-bold ${bySeverity.emergency > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                                {bySeverity.emergency}
                            </p>
                            <p className="text-sm text-slate-600">Darurat</p>
                        </CardContent>
                    </Card>

                    <Card className={`border-2 ${bySeverity.critical > 0 ? 'border-orange-300 bg-orange-50' : 'border-slate-200'}`}>
                        <CardContent className="p-4 text-center">
                            <AlertTriangle className={`w-8 h-8 mx-auto mb-2 ${bySeverity.critical > 0 ? 'text-orange-600' : 'text-slate-400'}`} />
                            <p className={`text-3xl font-bold ${bySeverity.critical > 0 ? 'text-orange-600' : 'text-slate-400'}`}>
                                {bySeverity.critical}
                            </p>
                            <p className="text-sm text-slate-600">Kritis</p>
                        </CardContent>
                    </Card>

                    <Card className={`border-2 ${bySeverity.warning > 0 ? 'border-amber-300 bg-amber-50' : 'border-slate-200'}`}>
                        <CardContent className="p-4 text-center">
                            <ShieldAlert className={`w-8 h-8 mx-auto mb-2 ${bySeverity.warning > 0 ? 'text-amber-600' : 'text-slate-400'}`} />
                            <p className={`text-3xl font-bold ${bySeverity.warning > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                                {bySeverity.warning}
                            </p>
                            <p className="text-sm text-slate-600">Peringatan</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Emergency Contacts */}
                <Card className="mb-8">
                    <CardHeader>
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <Phone className="w-5 h-5 text-emerald-600" />
                            Kontak Darurat
                        </h2>
                    </CardHeader>
                    <CardContent>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {[
                                { name: 'Pemadam Kebakaran', number: '113' },
                                { name: 'Ambulans', number: '118/119' },
                                { name: 'BPBD', number: '112' },
                                { name: 'PLN', number: '123' }
                            ].map((contact) => (
                                <div key={contact.name} className="p-4 rounded-xl bg-slate-50 text-center">
                                    <p className="font-bold text-2xl text-emerald-600">{contact.number}</p>
                                    <p className="text-sm text-slate-600">{contact.name}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Alerts List */}
                <Card>
                    <CardHeader>
                        <h2 className="text-lg font-semibold">Riwayat Keadaan Darurat</h2>
                    </CardHeader>
                    <CardContent>
                        {alerts.length === 0 ? (
                            <p className="text-center text-slate-500 py-8">Tidak ada riwayat keadaan darurat</p>
                        ) : (
                            <div className="space-y-4">
                                {alerts.map((alert) => (
                                    <div
                                        key={alert.id}
                                        className={`p-4 rounded-xl border-2 ${alert.isActive ? 'border-red-300 bg-red-50' : 'border-slate-200'}`}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${getSeverityStyle(alert.severity)}`}>
                                                        {alert.severity.toUpperCase()}
                                                    </span>
                                                    <span className="px-2 py-1 rounded bg-slate-100 text-xs font-medium">
                                                        {getTypeLabel(alert.alertType)}
                                                    </span>
                                                    {alert.isActive && (
                                                        <span className="px-2 py-1 rounded-full bg-red-600 text-white text-xs font-bold animate-pulse">
                                                            AKTIF
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="font-semibold text-lg mb-1">{alert.title}</h3>
                                                <p className="text-slate-600 text-sm mb-3">{alert.description}</p>

                                                <div className="flex items-center gap-4 text-xs text-slate-500">
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="w-3 h-3" />
                                                        {alert.region.name}
                                                    </span>
                                                    {alert.affectedRadius && (
                                                        <span>Radius: {alert.affectedRadius} km</span>
                                                    )}
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {new Date(alert.createdAt).toLocaleString('id-ID')}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {alert.emergencyActions && alert.emergencyActions.length > 0 && (
                                            <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
                                                <p className="text-sm font-semibold text-amber-800 mb-2">Langkah Darurat:</p>
                                                <ul className="text-sm text-amber-700 space-y-1">
                                                    {alert.emergencyActions.map((action, idx) => (
                                                        <li key={idx}>• {action}</li>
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
