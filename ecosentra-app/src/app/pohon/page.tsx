'use client'

import { useEffect, useState, useCallback } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { TreePine, Leaf, Wind, Thermometer, Loader2, Sparkles, Plus, MapPin, Calendar, X, Check, Eye, Map, List, Heart, Users, TrendingUp } from 'lucide-react'
import dynamic from 'next/dynamic'

// Dynamic import for map component (no SSR)
const TreeMap = dynamic(() => import('@/components/maps/TreeMap'), { ssr: false })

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
    tempReduction: number
    photoUrl: string | null
}

interface Region {
    id: number
    code: string
    name: string
    latitude: number
    longitude: number
}

interface Summary {
    totalTrees: number
    totalCO2Absorbed: string
    totalO2Produced: string
    avgTempReduction: string
}

const TREE_SPECIES = [
    { value: 'Pohon Trembesi', label: 'Trembesi', co2PerYear: 28.5 },
    { value: 'Pohon Mahoni', label: 'Mahoni', co2PerYear: 18.2 },
    { value: 'Pohon Ketapang', label: 'Ketapang', co2PerYear: 12.8 },
    { value: 'Pohon Beringin', label: 'Beringin', co2PerYear: 35.0 },
    { value: 'Pohon Flamboyan', label: 'Flamboyan', co2PerYear: 15.5 },
    { value: 'Pohon Mangga', label: 'Mangga', co2PerYear: 8.2 },
    { value: 'Pohon Jambu Air', label: 'Jambu Air', co2PerYear: 6.5 },
    { value: 'Pohon Angsana', label: 'Angsana', co2PerYear: 22.0 },
]

export default function PohonPage() {
    const [trees, setTrees] = useState<PlantedTree[]>([])
    const [regions, setRegions] = useState<Region[]>([])
    const [summary, setSummary] = useState<Summary | null>(null)
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid')
    const [submitting, setSubmitting] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')

    // Form state
    const [formData, setFormData] = useState({
        treeSpecies: '',
        nickname: '',
        regionId: '',
        latitude: '',
        longitude: ''
    })

    const fetchData = useCallback(async () => {
        try {
            const [treesRes, regionsRes] = await Promise.all([
                fetch('/api/trees'),
                fetch('/api/regions')
            ])
            const treesData = await treesRes.json()
            const regionsData = await regionsRes.json()
            setTrees(treesData.trees || [])
            setSummary(treesData.summary)
            setRegions(regionsData.regions || [])
        } catch (error) {
            console.error('Failed to fetch:', error)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchData()
    }, [fetchData])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitting(true)

        try {
            const selectedRegion = regions.find(r => r.id === parseInt(formData.regionId))
            const res = await fetch('/api/trees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: 1, // Demo user
                    regionId: parseInt(formData.regionId),
                    treeSpecies: formData.treeSpecies,
                    nickname: formData.nickname || null,
                    latitude: formData.latitude ? parseFloat(formData.latitude) : selectedRegion?.latitude,
                    longitude: formData.longitude ? parseFloat(formData.longitude) : selectedRegion?.longitude,
                })
            })

            if (res.ok) {
                const data = await res.json()
                setSuccessMessage(`🌳 Pohon berhasil ditanam! +${data.pointsAwarded} EcoPoints`)
                setFormData({ treeSpecies: '', nickname: '', regionId: '', latitude: '', longitude: '' })
                await fetchData()
                setTimeout(() => {
                    setShowModal(false)
                    setSuccessMessage('')
                }, 2000)
            }
        } catch (error) {
            console.error('Failed to plant tree:', error)
        } finally {
            setSubmitting(false)
        }
    }

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'mature': return 'bg-emerald-100 text-emerald-700'
            case 'growing': return 'bg-green-100 text-green-700'
            default: return 'bg-lime-100 text-lime-700'
        }
    }

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'mature': return 'Dewasa'
            case 'growing': return 'Bertumbuh'
            default: return 'Baru Tanam'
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
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/20">
                                <TreePine className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl sm:text-4xl font-bold text-white">EcoTree</h1>
                                <p className="text-emerald-100">Tanam pohon digital, bantu lingkungan nyata</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowModal(true)}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/20 backdrop-blur-sm text-white font-semibold border border-white/30 hover:bg-white/30 transition-all"
                        >
                            <Plus className="w-5 h-5" />
                            Tanam Pohon
                        </button>
                    </div>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Impact Summary */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-0 shadow-xl">
                        <CardContent className="p-6">
                            <TreePine className="w-8 h-8 text-green-200 mb-2" />
                            <p className="text-green-100 text-sm">Total Pohon</p>
                            <p className="text-3xl font-bold">{summary?.totalTrees || 0}</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white border-0 shadow-xl">
                        <CardContent className="p-6">
                            <Leaf className="w-8 h-8 text-teal-200 mb-2" />
                            <p className="text-teal-100 text-sm">CO₂ Diserap</p>
                            <p className="text-3xl font-bold">{summary?.totalCO2Absorbed || '0'} <span className="text-lg font-normal">kg</span></p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0 shadow-xl">
                        <CardContent className="p-6">
                            <Wind className="w-8 h-8 text-blue-200 mb-2" />
                            <p className="text-blue-100 text-sm">O₂ Dihasilkan</p>
                            <p className="text-3xl font-bold">{summary?.totalO2Produced || '0'} <span className="text-lg font-normal">kg</span></p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-rose-500 to-pink-600 text-white border-0 shadow-xl">
                        <CardContent className="p-6">
                            <Thermometer className="w-8 h-8 text-rose-200 mb-2" />
                            <p className="text-rose-100 text-sm">Penurunan Suhu</p>
                            <p className="text-3xl font-bold">{summary?.avgTempReduction || '0'}°<span className="text-lg font-normal">C</span></p>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Stats */}
                <div className="grid sm:grid-cols-3 gap-4 mb-8">
                    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur">
                        <CardContent className="p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-pink-100 flex items-center justify-center">
                                <Heart className="w-5 h-5 text-pink-600" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Pohon Diadopsi</p>
                                <p className="text-xl font-bold text-slate-900">{trees.filter(t => t.nickname).length}</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur">
                        <CardContent className="p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                                <Users className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Kontributor</p>
                                <p className="text-xl font-bold text-slate-900">{new Set(trees.map(t => t.user.id)).size}</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur">
                        <CardContent className="p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                                <TrendingUp className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Pohon Dewasa</p>
                                <p className="text-xl font-bold text-slate-900">{trees.filter(t => t.status === 'mature').length}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Points Earned Banner */}
                <div className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-amber-900 shadow-xl">
                    <div className="flex items-center gap-4">
                        <Sparkles className="w-10 h-10" />
                        <div>
                            <p className="font-semibold">Setiap pohon = 50 EcoPoints!</p>
                            <p className="text-sm text-amber-800">Kumpulkan poin untuk membuka badge dan naik leaderboard</p>
                        </div>
                    </div>
                </div>

                {/* View Toggle */}
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Pohon yang Ditanam</h2>
                    <div className="flex bg-white rounded-lg shadow p-1">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-emerald-500 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                        >
                            <List className="w-4 h-4" />
                            Grid
                        </button>
                        <button
                            onClick={() => setViewMode('map')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${viewMode === 'map' ? 'bg-emerald-500 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                        >
                            <Map className="w-4 h-4" />
                            Peta
                        </button>
                    </div>
                </div>

                {/* Tree Grid or Map */}
                {viewMode === 'map' ? (
                    <Card className="mb-8 overflow-hidden">
                        <CardContent className="p-0">
                            <div className="h-[500px]">
                                <TreeMap trees={trees} />
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardContent className="p-6">
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {trees.map((tree) => (
                                    <div
                                        key={tree.id}
                                        className="p-4 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 hover:shadow-lg transition-all"
                                    >
                                        {/* Tree Visual */}
                                        <div className="w-full h-24 rounded-lg bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center mb-3 relative overflow-hidden">
                                            <TreePine className={`text-emerald-600 ${tree.status === 'mature' ? 'w-16 h-16' : tree.status === 'growing' ? 'w-12 h-12' : 'w-8 h-8'} transition-all`} />
                                            <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-amber-200 to-transparent" />
                                            {tree.nickname && (
                                                <div className="absolute top-2 right-2">
                                                    <Heart className="w-4 h-4 text-pink-500 fill-pink-500" />
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex items-start justify-between mb-2">
                                            <div>
                                                <h3 className="font-semibold text-slate-900">{tree.nickname || tree.treeSpecies}</h3>
                                                <p className="text-sm text-slate-500">{tree.treeSpecies}</p>
                                            </div>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusStyle(tree.status)}`}>
                                                {getStatusLabel(tree.status)}
                                            </span>
                                        </div>

                                        <div className="space-y-1 text-xs text-slate-600">
                                            <p className="flex items-center gap-1">
                                                <MapPin className="w-3 h-3" />
                                                {tree.region.name}
                                            </p>
                                            <p className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(tree.plantedAt).toLocaleDateString('id-ID')}
                                            </p>
                                        </div>

                                        <div className="mt-3 pt-3 border-t border-green-200 grid grid-cols-3 gap-2 text-center text-xs">
                                            <div>
                                                <p className="font-bold text-emerald-600">{tree.estimatedCO2.toFixed(2)}</p>
                                                <p className="text-slate-500">kg CO₂</p>
                                            </div>
                                            <div>
                                                <p className="font-bold text-blue-600">{tree.estimatedO2.toFixed(2)}</p>
                                                <p className="text-slate-500">kg O₂</p>
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-700">{tree.height.toFixed(0)}</p>
                                                <p className="text-slate-500">cm</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </main>

            <Footer />

            {/* Plant Tree Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        {successMessage ? (
                            <div className="p-8 text-center">
                                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-100 flex items-center justify-center">
                                    <Check className="w-8 h-8 text-emerald-600" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2">Berhasil!</h3>
                                <p className="text-emerald-600 font-medium">{successMessage}</p>
                            </div>
                        ) : (
                            <>
                                <div className="p-6 bg-gradient-to-r from-green-500 to-emerald-600 text-white">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <TreePine className="w-8 h-8" />
                                            <div>
                                                <h3 className="text-xl font-bold">Tanam Pohon Baru</h3>
                                                <p className="text-green-100 text-sm">Tambahkan pohon virtual Anda</p>
                                            </div>
                                        </div>
                                        <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                                            <X className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Jenis Pohon *</label>
                                        <select
                                            required
                                            value={formData.treeSpecies}
                                            onChange={(e) => setFormData({ ...formData, treeSpecies: e.target.value })}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                                        >
                                            <option value="">Pilih jenis pohon...</option>
                                            {TREE_SPECIES.map((species) => (
                                                <option key={species.value} value={species.value}>
                                                    {species.label} (~{species.co2PerYear} kg CO₂/tahun)
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Nama Pohon (Opsional)</label>
                                        <input
                                            type="text"
                                            placeholder="Beri nama pohon Anda..."
                                            value={formData.nickname}
                                            onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Lokasi Wilayah *</label>
                                        <select
                                            required
                                            value={formData.regionId}
                                            onChange={(e) => setFormData({ ...formData, regionId: e.target.value })}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                                        >
                                            <option value="">Pilih wilayah...</option>
                                            {regions.map((region) => (
                                                <option key={region.id} value={region.id}>
                                                    {region.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">Latitude (Opsional)</label>
                                            <input
                                                type="number"
                                                step="any"
                                                placeholder="-6.2088"
                                                value={formData.latitude}
                                                onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">Longitude (Opsional)</label>
                                            <input
                                                type="number"
                                                step="any"
                                                placeholder="106.8456"
                                                value={formData.longitude}
                                                onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                                            />
                                        </div>
                                    </div>

                                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                                        <div className="flex items-center gap-2 text-amber-800">
                                            <Sparkles className="w-5 h-5" />
                                            <p className="font-medium">Anda akan mendapatkan +50 EcoPoints!</p>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {submitting ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                Menanam...
                                            </>
                                        ) : (
                                            <>
                                                <TreePine className="w-5 h-5" />
                                                Tanam Pohon Sekarang
                                            </>
                                        )}
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
