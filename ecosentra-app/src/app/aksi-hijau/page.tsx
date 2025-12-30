'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { TreePine, Map as MapIcon, Loader2, Filter, Leaf, Wind, Users, Calendar, TrendingUp, Droplets, CheckCircle, Clock, AlertTriangle } from 'lucide-react'
import dynamic from 'next/dynamic'

// Dynamic import for map component (no SSR)
const AksiHijauMap = dynamic(() => import('@/components/maps/AksiHijauMap'), { ssr: false })

interface PlantedTree {
    id: number
    region: { id: number; code: string; name: string }
    user: { id: number; name: string }
    treeSpecies: string
    nickname: string | null
    plantedAt: string
    latitude: number | null
    longitude: number | null
    height: number
    status: string
    estimatedCO2: number
    estimatedO2: number
}

interface CommunityEvent {
    id: number
    region: { id: number; code: string; name: string; latitude: number; longitude: number }
    title: string
    description: string
    eventType: string
    location: string
    startDate: string
    status: string
    currentParticipants: number
    maxParticipants: number
}

interface GreenSpace {
    id: number
    region: { id: number; code: string; name: string; latitude: number; longitude: number }
    greenPercentage: number
    parkCount: number
    treeCount: number
    recommendation: string
}

export default function AksiHijauPage() {
    const [trees, setTrees] = useState<PlantedTree[]>([])
    const [events, setEvents] = useState<CommunityEvent[]>([])
    const [greenSpaces, setGreenSpaces] = useState<GreenSpace[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState<'all' | 'trees' | 'events' | 'spaces'>('all')

    useEffect(() => {
        async function fetchData() {
            try {
                const [treesRes, eventsRes, spacesRes] = await Promise.all([
                    fetch('/api/trees'),
                    fetch('/api/events'),
                    fetch('/api/green-spaces')
                ])
                const treesData = await treesRes.json()
                const eventsData = await eventsRes.json()
                const spacesData = await spacesRes.json()

                setTrees(treesData.trees || [])
                setEvents(eventsData.events || [])
                setGreenSpaces(spacesData.greenSpaces || [])
            } catch (error) {
                console.error('Failed to fetch:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    // Calculate stats
    const totalCO2 = trees.reduce((sum, t) => sum + t.estimatedCO2, 0)
    const activeEvents = events.filter(e => e.status === 'upcoming' || e.status === 'ongoing')
    const avgGreenPercentage = greenSpaces.reduce((sum, g) => sum + g.greenPercentage, 0) / greenSpaces.length || 0
    const totalParticipants = events.reduce((sum, e) => sum + e.currentParticipants, 0)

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
                            <MapIcon className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-bold text-white">Peta Aksi Hijau</h1>
                            <p className="text-emerald-100">Monitoring lokasi pohon, event, dan ruang hijau</p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Stats Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-0 shadow-lg">
                        <CardContent className="p-4">
                            <TreePine className="w-6 h-6 text-green-200 mb-1" />
                            <p className="text-green-100 text-xs">Total Pohon</p>
                            <p className="text-2xl font-bold">{trees.length}</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white border-0 shadow-lg">
                        <CardContent className="p-4">
                            <Leaf className="w-6 h-6 text-teal-200 mb-1" />
                            <p className="text-teal-100 text-xs">CO₂ Diserap</p>
                            <p className="text-2xl font-bold">{totalCO2.toFixed(1)} <span className="text-sm font-normal">kg</span></p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0 shadow-lg">
                        <CardContent className="p-4">
                            <Calendar className="w-6 h-6 text-blue-200 mb-1" />
                            <p className="text-blue-100 text-xs">Event Aktif</p>
                            <p className="text-2xl font-bold">{activeEvents.length}</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0 shadow-lg">
                        <CardContent className="p-4">
                            <Users className="w-6 h-6 text-amber-200 mb-1" />
                            <p className="text-amber-100 text-xs">Partisipan</p>
                            <p className="text-2xl font-bold">{totalParticipants}</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filter Tabs */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="text-sm font-medium text-slate-600 flex items-center gap-1">
                        <Filter className="w-4 h-4" /> Filter:
                    </span>
                    {[
                        { key: 'all', label: 'Semua', count: trees.length + events.length + greenSpaces.length },
                        { key: 'trees', label: 'Pohon', count: trees.length, icon: TreePine },
                        { key: 'events', label: 'Event', count: events.length, icon: Calendar },
                        { key: 'spaces', label: 'RTH', count: greenSpaces.length, icon: Droplets }
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setFilter(tab.key as typeof filter)}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === tab.key
                                ? 'bg-emerald-500 text-white shadow'
                                : 'bg-white text-slate-600 hover:bg-slate-50'
                                }`}
                        >
                            {tab.icon && <tab.icon className="w-4 h-4" />}
                            {tab.label} ({tab.count})
                        </button>
                    ))}
                </div>

                {/* Map Section */}
                <Card className="mb-6 overflow-hidden">
                    <CardContent className="p-0">
                        <div className="h-[500px]">
                            <AksiHijauMap
                                trees={filter === 'all' || filter === 'trees' ? trees : []}
                                events={filter === 'all' || filter === 'events' ? events : []}
                                greenSpaces={filter === 'all' || filter === 'spaces' ? greenSpaces : []}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Activity Feed */}
                <div className="grid md:grid-cols-2 gap-6">
                    {/* Recent Trees */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <TreePine className="w-5 h-5 text-emerald-600" />
                                <h2 className="font-semibold">Pohon Terbaru</h2>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {trees.slice(0, 5).map((tree) => (
                                    <div key={tree.id} className="flex items-center gap-3 p-2 rounded-lg bg-green-50">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tree.status === 'mature' ? 'bg-emerald-500' :
                                            tree.status === 'growing' ? 'bg-green-500' : 'bg-lime-500'
                                            }`}>
                                            <TreePine className="w-4 h-4 text-white" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-slate-900 truncate">{tree.nickname || tree.treeSpecies}</p>
                                            <p className="text-xs text-slate-500">{tree.region.name}</p>
                                        </div>
                                        <div className="text-right text-xs">
                                            <p className="font-medium text-emerald-600">+{tree.estimatedCO2.toFixed(1)} kg</p>
                                            <p className="text-slate-400">CO₂</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Upcoming Events */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-blue-600" />
                                <h2 className="font-semibold">Event Mendatang</h2>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {events.filter(e => e.status !== 'completed').slice(0, 5).map((event) => (
                                    <div key={event.id} className="flex items-start gap-3 p-2 rounded-lg bg-blue-50">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${event.status === 'ongoing' ? 'bg-green-500' : 'bg-blue-500'
                                            }`}>
                                            {event.status === 'ongoing' ? (
                                                <CheckCircle className="w-4 h-4 text-white" />
                                            ) : (
                                                <Clock className="w-4 h-4 text-white" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-slate-900 truncate">{event.title}</p>
                                            <p className="text-xs text-slate-500">{new Date(event.startDate).toLocaleDateString('id-ID')}</p>
                                        </div>
                                        <div className="text-right text-xs">
                                            <p className="font-medium text-blue-600">{event.currentParticipants}/{event.maxParticipants}</p>
                                            <p className="text-slate-400">peserta</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Green Space Summary */}
                <Card className="mt-6">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Droplets className="w-5 h-5 text-teal-600" />
                                <h2 className="font-semibold">Status Ruang Terbuka Hijau</h2>
                            </div>
                            <span className="text-sm text-slate-500">Target: 30%</span>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {greenSpaces.slice(0, 6).map((gs) => {
                                const isAboveTarget = gs.greenPercentage >= 30
                                return (
                                    <div key={gs.id} className={`p-4 rounded-xl border ${isAboveTarget ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
                                        <div className="flex items-center justify-between mb-2">
                                            <h3 className="font-medium text-slate-900">{gs.region.name}</h3>
                                            {isAboveTarget ? (
                                                <CheckCircle className="w-5 h-5 text-emerald-500" />
                                            ) : (
                                                <AlertTriangle className="w-5 h-5 text-amber-500" />
                                            )}
                                        </div>
                                        <div className="mb-2">
                                            <div className="flex justify-between text-xs mb-1">
                                                <span>RTH</span>
                                                <span className="font-medium">{gs.greenPercentage.toFixed(1)}%</span>
                                            </div>
                                            <div className="w-full h-2 bg-white rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${isAboveTarget ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                                    style={{ width: `${Math.min(100, (gs.greenPercentage / 30) * 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                        <div className="flex gap-4 text-xs text-slate-600">
                                            <span>{gs.parkCount} taman</span>
                                            <span>{gs.treeCount.toLocaleString()} pohon</span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </CardContent>
                </Card>
            </main>

            <Footer />
        </div>
    )
}
