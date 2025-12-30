'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/Badge'
import { Select } from '@/components/ui/Input'
import { Loader2, Layers, X, MapPin, AlertTriangle } from 'lucide-react'

// Dynamic import for Leaflet components (SSR issues)
const MapContainer = dynamic(
    () => import('react-leaflet').then(mod => mod.MapContainer),
    { ssr: false }
)
const TileLayer = dynamic(
    () => import('react-leaflet').then(mod => mod.TileLayer),
    { ssr: false }
)
const Popup = dynamic(
    () => import('react-leaflet').then(mod => mod.Popup),
    { ssr: false }
)
const GeoJSON = dynamic(
    () => import('react-leaflet').then(mod => mod.GeoJSON),
    { ssr: false }
)
const CircleMarker = dynamic(
    () => import('react-leaflet').then(mod => mod.CircleMarker),
    { ssr: false }
)

// Dynamic import for marker cluster
const MarkerClusterGroup = dynamic(
    () => import('react-leaflet-cluster').then(mod => mod.default),
    { ssr: false }
)

interface FusedIndex {
    id: number
    region: {
        id: number
        code: string
        name: string
        latitude: number
        longitude: number
    }
    overallScore: number
    riskLevel: string
}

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

interface GeoJSONFeature {
    type: string
    properties: {
        code: string
        name: string
    }
    geometry: {
        type: string
        coordinates: number[][][]
    }
}

interface GeoJSONData {
    type: string
    features: GeoJSONFeature[]
}

const categoryColors: Record<string, string> = {
    sampah: '#ef4444',
    udara: '#f59e0b',
    air: '#3b82f6',
    banjir: '#6366f1',
    kebisingan: '#8b5cf6',
    penghijauan: '#10b981',
}

const riskColors: Record<string, string> = {
    low: '#10b981',
    medium: '#f59e0b',
    high: '#ef4444',
    critical: '#dc2626',
}

export default function PetaPage() {
    const [fusedData, setFusedData] = useState<FusedIndex[]>([])
    const [reports, setReports] = useState<Report[]>([])
    const [geoJsonData, setGeoJsonData] = useState<GeoJSONData | null>(null)
    const [loading, setLoading] = useState(true)
    const [showBoundaries, setShowBoundaries] = useState(true)
    const [showReports, setShowReports] = useState(true)
    const [categoryFilter, setCategoryFilter] = useState('')
    const [selectedReport, setSelectedReport] = useState<Report | null>(null)
    const [isMounted, setIsMounted] = useState(false)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [L, setL] = useState<any>(null)

    useEffect(() => {
        setIsMounted(true)
        // Dynamically import leaflet on client side only
        import('leaflet').then(leaflet => {
            setL(leaflet.default)
        })
    }, [])

    useEffect(() => {
        async function fetchData() {
            try {
                const [fusedRes, reportsRes, geoRes] = await Promise.all([
                    fetch('/api/fused-index'),
                    fetch('/api/reports?status=approved&limit=100'),
                    fetch('/data/jakarta.geojson'),
                ])

                const fusedJson = await fusedRes.json()
                const reportsJson = await reportsRes.json()
                const geoJson = await geoRes.json()

                setFusedData(fusedJson)
                setReports(reportsJson.reports || [])
                setGeoJsonData(geoJson)
            } catch (error) {
                console.error('Failed to fetch map data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    const filteredReports = categoryFilter
        ? reports.filter(r => r.category === categoryFilter)
        : reports

    // Create a map of region code to risk level
    const regionRiskMap = useMemo(() => {
        const map: Record<string, { riskLevel: string; overallScore: number; name: string }> = {}
        fusedData.forEach(item => {
            map[item.region.code] = {
                riskLevel: item.riskLevel,
                overallScore: item.overallScore,
                name: item.region.name
            }
        })
        return map
    }, [fusedData])

    // Style function for GeoJSON polygons
    const getRegionStyle = useCallback((feature: GeoJSONFeature | undefined) => {
        if (!feature) return {}
        const regionData = regionRiskMap[feature.properties.code]
        const riskLevel = regionData?.riskLevel || 'low'
        const color = riskColors[riskLevel] || riskColors.low

        return {
            fillColor: color,
            fillOpacity: 0.35,
            color: color,
            weight: 2,
            opacity: 0.8,
        }
    }, [regionRiskMap])

    // Event handlers for GeoJSON features
    const onEachFeature = useCallback((feature: GeoJSONFeature, layer: L.Layer) => {
        const regionData = regionRiskMap[feature.properties.code]
        const riskLevel = regionData?.riskLevel || 'low'
        const score = regionData?.overallScore?.toFixed(1) || 'N/A'

        const riskLabels: Record<string, string> = {
            low: 'Rendah',
            medium: 'Sedang',
            high: 'Tinggi',
            critical: 'Kritis'
        }

        layer.bindPopup(`
            <div class="p-2">
                <h3 class="font-semibold text-lg">${feature.properties.name}</h3>
                <p class="text-sm text-slate-600">Skor: ${score}</p>
                <span class="inline-block mt-1 px-2 py-1 text-xs font-medium rounded-full" 
                    style="background-color: ${riskColors[riskLevel]}20; color: ${riskColors[riskLevel]}">
                    ${riskLabels[riskLevel] || riskLevel}
                </span>
            </div>
        `)

        layer.on({
            mouseover: (e: L.LeafletMouseEvent) => {
                const target = e.target as L.Path
                target.setStyle({
                    fillOpacity: 0.5,
                    weight: 3,
                })
            },
            mouseout: (e: L.LeafletMouseEvent) => {
                const target = e.target as L.Path
                target.setStyle({
                    fillOpacity: 0.35,
                    weight: 2,
                })
            },
        })
    }, [regionRiskMap])

    // Custom cluster icon creator - only works when L is loaded
    const createClusterCustomIcon = useCallback((cluster: { getChildCount: () => number }) => {
        if (!L) return null
        const count = cluster.getChildCount()
        let size = 'small'
        let dimension = 32

        if (count >= 10 && count < 30) {
            size = 'medium'
            dimension = 40
        } else if (count >= 30) {
            size = 'large'
            dimension = 48
        }

        return L.divIcon({
            html: `<div class="cluster-icon cluster-${size}">
                <span>${count}</span>
            </div>`,
            className: 'custom-cluster-icon',
            iconSize: L.point(dimension, dimension),
        })
    }, [L])

    if (loading || !isMounted || !L) {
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
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />

            <main className="flex-1 flex flex-col lg:flex-row pt-16">
                {/* Sidebar with Green Header */}
                <div className="w-full lg:w-80 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
                    {/* Green Header in Sidebar */}
                    <div className="p-6 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #047857 0%, #0d9488 50%, #059669 100%)' }}>
                        <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                        <div className="relative z-10 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                <MapPin className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-white">Peta Lingkungan</h1>
                                <p className="text-emerald-100 text-sm">Visualisasi data wilayah</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-4 lg:p-6 overflow-y-auto flex-1">

                        {/* Layer Controls */}
                        <Card className="mb-4">
                            <CardHeader className="py-3">
                                <div className="flex items-center gap-2">
                                    <Layers className="w-4 h-4 text-slate-600" />
                                    <span className="font-medium text-sm">Layer</span>
                                </div>
                            </CardHeader>
                            <CardContent className="py-3 space-y-3">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={showBoundaries}
                                        onChange={(e) => setShowBoundaries(e.target.checked)}
                                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                                    <span className="text-sm">Batas Wilayah & Risiko</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={showReports}
                                        onChange={(e) => setShowReports(e.target.checked)}
                                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <MapPin className="w-4 h-4 text-blue-500" />
                                    <span className="text-sm">Laporan Warga (Cluster)</span>
                                </label>
                            </CardContent>
                        </Card>

                        {/* Category Filter */}
                        <Card className="mb-4">
                            <CardContent className="py-3">
                                <Select
                                    label="Filter Kategori"
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    options={[
                                        { value: '', label: 'Semua Kategori' },
                                        { value: 'sampah', label: 'Sampah' },
                                        { value: 'udara', label: 'Udara' },
                                        { value: 'air', label: 'Air' },
                                        { value: 'banjir', label: 'Banjir' },
                                        { value: 'kebisingan', label: 'Kebisingan' },
                                        { value: 'penghijauan', label: 'Penghijauan' },
                                    ]}
                                />
                            </CardContent>
                        </Card>

                        {/* Legend */}
                        <Card>
                            <CardHeader className="py-3">
                                <span className="font-medium text-sm">Legenda</span>
                            </CardHeader>
                            <CardContent className="py-3 space-y-3">
                                <div>
                                    <p className="text-xs text-slate-500 mb-2">Level Risiko (Batas Wilayah)</p>
                                    <div className="space-y-1">
                                        {Object.entries({ low: 'Rendah', medium: 'Sedang', high: 'Tinggi', critical: 'Kritis' }).map(([key, label]) => (
                                            <div key={key} className="flex items-center gap-2">
                                                <div className="w-4 h-3 rounded" style={{ backgroundColor: riskColors[key], opacity: 0.6 }} />
                                                <span className="text-xs">{label}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 mb-2">Kategori Laporan</p>
                                    <div className="grid grid-cols-2 gap-1">
                                        {Object.entries(categoryColors).map(([cat, color]) => (
                                            <div key={cat} className="flex items-center gap-2">
                                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                                                <span className="text-xs capitalize">{cat}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Stats */}
                        <div className="mt-4 text-sm text-slate-600 space-y-1">
                            <p>{fusedData.length} wilayah dipantau</p>
                            <p>{filteredReports.length} laporan ditampilkan</p>
                            {showReports && filteredReports.length > 10 && (
                                <p className="text-xs text-emerald-600">
                                    ✓ Clustering aktif - zoom untuk detail
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Map Container */}
                <div className="flex-1 relative" style={{ minHeight: '500px' }}>
                    <MapContainer
                        center={[-6.2088, 106.8456]}
                        zoom={11}
                        style={{ height: '100%', width: '100%', minHeight: '500px' }}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        {/* GeoJSON Boundaries Layer */}
                        {showBoundaries && geoJsonData && (
                            <GeoJSON
                                key={JSON.stringify(regionRiskMap)}
                                data={geoJsonData as GeoJSON.FeatureCollection}
                                style={(feature) => getRegionStyle(feature as unknown as GeoJSONFeature)}
                                onEachFeature={(feature, layer) => onEachFeature(feature as unknown as GeoJSONFeature, layer)}
                            />
                        )}

                        {/* Clustered Report Markers */}
                        {showReports && filteredReports.length > 0 && (
                            <MarkerClusterGroup
                                chunkedLoading
                                iconCreateFunction={createClusterCustomIcon}
                                maxClusterRadius={50}
                                spiderfyOnMaxZoom={true}
                                showCoverageOnHover={false}
                            >
                                {filteredReports.map((report) => {
                                    const color = categoryColors[report.category] || '#666'
                                    return (
                                        <CircleMarker
                                            key={`report-${report.id}`}
                                            center={[report.latitude, report.longitude]}
                                            radius={8}
                                            pathOptions={{
                                                color: color,
                                                fillColor: color,
                                                fillOpacity: 0.8,
                                                weight: 2,
                                            }}
                                            eventHandlers={{
                                                click: () => setSelectedReport(report),
                                            }}
                                        >
                                            <Popup>
                                                <div className="p-2 max-w-xs">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="capitalize font-semibold">{report.category}</span>
                                                        <StatusBadge status={report.status} />
                                                    </div>
                                                    <p className="text-sm text-slate-600 mb-2">{report.description}</p>
                                                    <p className="text-xs text-slate-400">
                                                        {new Date(report.createdAt).toLocaleDateString('id-ID')}
                                                    </p>
                                                </div>
                                            </Popup>
                                        </CircleMarker>
                                    )
                                })}
                            </MarkerClusterGroup>
                        )}
                    </MapContainer>

                    {/* Selected Report Panel */}
                    {selectedReport && (
                        <div className="absolute bottom-4 left-4 right-4 lg:left-auto lg:right-4 lg:w-80 bg-white rounded-xl shadow-lg p-4 z-[1000]">
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <span className="capitalize font-semibold">{selectedReport.category}</span>
                                    <p className="text-sm text-slate-500">{selectedReport.region.name}</p>
                                </div>
                                <button
                                    onClick={() => setSelectedReport(null)}
                                    className="p-1 hover:bg-slate-100 rounded"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <p className="text-sm text-slate-600 mb-3">{selectedReport.description}</p>
                            <div className="flex items-center justify-between text-xs text-slate-400">
                                <span>{new Date(selectedReport.createdAt).toLocaleDateString('id-ID')}</span>
                                <StatusBadge status={selectedReport.status} />
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    )
}
