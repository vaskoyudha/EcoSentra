'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Users, Calendar, MapPin, Clock, CheckCircle, Loader2, UserPlus, Leaf, Trash2, BookOpen, Binoculars } from 'lucide-react'

interface CommunityEvent {
    id: number
    region: { id: number; code: string; name: string }
    title: string
    description: string
    eventType: string
    location: string
    startDate: string
    maxParticipants: number
    currentParticipants: number
    status: string
    organizerName: string
}

interface Summary {
    total: number
    upcoming: number
    ongoing: number
    completed: number
    totalParticipants: number
}

export default function KomunitasPage() {
    const [events, setEvents] = useState<CommunityEvent[]>([])
    const [summary, setSummary] = useState<Summary | null>(null)
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('')

    useEffect(() => {
        async function fetchData() {
            try {
                const url = filter ? `/api/events?status=${filter}` : '/api/events'
                const res = await fetch(url)
                const data = await res.json()
                setEvents(data.events || [])
                setSummary(data.summary)
            } catch (error) {
                console.error('Failed to fetch:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [filter])

    const getEventIcon = (type: string) => {
        switch (type) {
            case 'cleanup': return Trash2
            case 'planting': return Leaf
            case 'education': return BookOpen
            case 'monitoring': return Binoculars
            default: return Users
        }
    }

    const getEventTypeLabel = (type: string) => {
        switch (type) {
            case 'cleanup': return 'Aksi Bersih'
            case 'planting': return 'Penanaman'
            case 'education': return 'Edukasi'
            case 'monitoring': return 'Monitoring'
            default: return type
        }
    }

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'upcoming': return { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Akan Datang' }
            case 'ongoing': return { bg: 'bg-green-100', text: 'text-green-700', label: 'Berlangsung' }
            default: return { bg: 'bg-slate-100', text: 'text-slate-700', label: 'Selesai' }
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
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-teal-50/30 to-cyan-50/30">
            <Navbar />

            {/* Green Header Section */}
            <div className="relative pt-16 pb-8 overflow-hidden">
                <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #047857 0%, #0d9488 50%, #059669 100%)' }} />
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl" />
                </div>
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm mb-4 shadow-lg border border-white/20">
                        <Users className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-white">Community Action Hub</h1>
                    <p className="text-emerald-100">Bergabung dengan aksi lingkungan bersama komunitas!</p>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Summary Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0">
                        <CardContent className="p-4 text-center">
                            <Calendar className="w-8 h-8 text-blue-200 mx-auto mb-1" />
                            <p className="text-2xl font-bold">{summary?.upcoming || 0}</p>
                            <p className="text-xs text-blue-100">Akan Datang</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-0">
                        <CardContent className="p-4 text-center">
                            <CheckCircle className="w-8 h-8 text-green-200 mx-auto mb-1" />
                            <p className="text-2xl font-bold">{summary?.ongoing || 0}</p>
                            <p className="text-xs text-green-100">Berlangsung</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-slate-500 to-slate-600 text-white border-0">
                        <CardContent className="p-4 text-center">
                            <Users className="w-8 h-8 text-slate-300 mx-auto mb-1" />
                            <p className="text-2xl font-bold">{summary?.completed || 0}</p>
                            <p className="text-xs text-slate-200">Selesai</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0">
                        <CardContent className="p-4 text-center">
                            <UserPlus className="w-8 h-8 text-amber-200 mx-auto mb-1" />
                            <p className="text-2xl font-bold">{summary?.totalParticipants || 0}</p>
                            <p className="text-xs text-amber-100">Total Peserta</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filter */}
                <div className="flex gap-2 mb-6">
                    {['', 'upcoming', 'ongoing', 'completed'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-4 py-2 rounded-xl font-medium transition-all ${filter === status ? 'bg-teal-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                        >
                            {status === '' ? 'Semua' : getStatusStyle(status).label}
                        </button>
                    ))}
                </div>

                {/* Events Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                    {events.map((event) => {
                        const EventIcon = getEventIcon(event.eventType)
                        const statusStyle = getStatusStyle(event.status)
                        const spotsLeft = event.maxParticipants - event.currentParticipants
                        const isFull = spotsLeft <= 0

                        return (
                            <Card key={event.id} className="overflow-hidden group hover:shadow-xl transition-all">
                                <div className="h-3 bg-gradient-to-r from-teal-500 to-cyan-500" />
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between gap-4 mb-4">
                                        <div className="flex items-start gap-3">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-100 to-cyan-100 flex items-center justify-center">
                                                <EventIcon className="w-6 h-6 text-teal-600" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg text-slate-900">{event.title}</h3>
                                                <span className="text-xs text-slate-500">{getEventTypeLabel(event.eventType)}</span>
                                            </div>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                                            {statusStyle.label}
                                        </span>
                                    </div>

                                    <p className="text-sm text-slate-600 mb-4">{event.description}</p>

                                    <div className="space-y-2 text-sm text-slate-600 mb-4">
                                        <p className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-teal-500" />
                                            {new Date(event.startDate).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                        </p>
                                        <p className="flex items-center gap-2">
                                            <MapPin className="w-4 h-4 text-teal-500" />
                                            {event.location}
                                        </p>
                                        <p className="flex items-center gap-2">
                                            <Users className="w-4 h-4 text-teal-500" />
                                            {event.currentParticipants} / {event.maxParticipants} peserta
                                        </p>
                                    </div>

                                    {/* Participation Bar */}
                                    <div className="mb-4">
                                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${isFull ? 'bg-red-500' : 'bg-teal-500'}`}
                                                style={{ width: `${(event.currentParticipants / event.maxParticipants) * 100}%` }}
                                            />
                                        </div>
                                        <p className="text-xs text-slate-500 mt-1">
                                            {isFull ? 'Kuota penuh' : `${spotsLeft} slot tersisa`}
                                        </p>
                                    </div>

                                    <button
                                        disabled={isFull || event.status === 'completed'}
                                        className={`w-full py-2 rounded-xl font-medium transition-all ${isFull || event.status === 'completed' ? 'bg-slate-200 text-slate-500 cursor-not-allowed' : 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white hover:shadow-lg'}`}
                                    >
                                        {event.status === 'completed' ? 'Selesai' : isFull ? 'Kuota Penuh' : 'Ikut Aksi'}
                                    </button>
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
