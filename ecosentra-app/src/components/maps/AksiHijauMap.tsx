'use client'

import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect } from 'react'
import { TreePine, Calendar, MapPin, Leaf, Users, Droplets, Clock } from 'lucide-react'

// Fix for default marker icon in Next.js
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: () => string })._getIconUrl
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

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

interface AksiHijauMapProps {
    trees: PlantedTree[]
    events: CommunityEvent[]
    greenSpaces: GreenSpace[]
}

// Custom icons
const createTreeIcon = (status: string) => {
    const colors: Record<string, string> = {
        mature: '#059669',
        growing: '#22c55e',
        planted: '#84cc16'
    }
    const color = colors[status] || colors.planted

    return L.divIcon({
        className: 'custom-marker',
        html: `<div style="width:28px;height:28px;background:${color};border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2">
                <path d="M12 2L3 14h9l-1 8 10-12h-9l1-8z"/>
            </svg>
        </div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
    })
}

const createEventIcon = (status: string) => {
    const color = status === 'ongoing' ? '#3b82f6' : '#8b5cf6'

    return L.divIcon({
        className: 'custom-marker',
        html: `<div style="width:32px;height:32px;background:${color};border-radius:8px;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
    })
}

const createGreenSpaceIcon = (percentage: number) => {
    const color = percentage >= 30 ? '#14b8a6' : '#f59e0b'

    return L.divIcon({
        className: 'custom-marker',
        html: `<div style="width:36px;height:36px;background:${color};border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
            <span style="color:white;font-weight:bold;font-size:10px;">${percentage.toFixed(0)}%</span>
        </div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
    })
}

// Auto-fit bounds
function FitBounds({ positions }: { positions: [number, number][] }) {
    const map = useMap()

    useEffect(() => {
        if (positions.length > 0) {
            const bounds = L.latLngBounds(positions)
            map.fitBounds(bounds, { padding: [50, 50] })
        }
    }, [map, positions])

    return null
}

export default function AksiHijauMap({ trees, events, greenSpaces }: AksiHijauMapProps) {
    // Filter items with valid coordinates
    const validTrees = trees.filter(t => t.latitude && t.longitude)
    const validEvents = events.filter(e => e.region?.latitude && e.region?.longitude)
    const validGreenSpaces = greenSpaces.filter(g => g.region?.latitude && g.region?.longitude)

    // Collect all positions
    const allPositions: [number, number][] = [
        ...validTrees.map(t => [t.latitude!, t.longitude!] as [number, number]),
        ...validEvents.map(e => [e.region.latitude, e.region.longitude] as [number, number]),
        ...validGreenSpaces.map(g => [g.region.latitude, g.region.longitude] as [number, number])
    ]

    const defaultCenter: [number, number] = [-6.2088, 106.8456]

    return (
        <MapContainer
            center={defaultCenter}
            zoom={11}
            style={{ height: '100%', width: '100%' }}
            className="z-0"
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {allPositions.length > 0 && <FitBounds positions={allPositions} />}

            {/* Green Space Circles (background layer) */}
            {validGreenSpaces.map((gs) => (
                <Circle
                    key={`gs-circle-${gs.id}`}
                    center={[gs.region.latitude, gs.region.longitude]}
                    radius={2000}
                    pathOptions={{
                        color: gs.greenPercentage >= 30 ? '#14b8a6' : '#f59e0b',
                        fillColor: gs.greenPercentage >= 30 ? '#14b8a6' : '#f59e0b',
                        fillOpacity: 0.1,
                        weight: 2
                    }}
                />
            ))}

            {/* Tree Markers */}
            {validTrees.map((tree) => (
                <Marker
                    key={`tree-${tree.id}`}
                    position={[tree.latitude!, tree.longitude!]}
                    icon={createTreeIcon(tree.status)}
                >
                    <Popup>
                        <div className="min-w-[200px]">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                                    <TreePine className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900">{tree.nickname || tree.treeSpecies}</p>
                                    <p className="text-xs text-slate-500">{tree.treeSpecies}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 p-2 bg-emerald-50 rounded-lg text-center text-xs">
                                <div>
                                    <p className="font-bold text-emerald-700">{tree.estimatedCO2.toFixed(1)} kg</p>
                                    <p className="text-slate-500">CO₂ diserap</p>
                                </div>
                                <div>
                                    <p className="font-bold text-slate-700">{tree.height} cm</p>
                                    <p className="text-slate-500">Tinggi</p>
                                </div>
                            </div>
                            <p className="text-xs text-slate-400 mt-2">📍 {tree.region.name}</p>
                        </div>
                    </Popup>
                </Marker>
            ))}

            {/* Event Markers */}
            {validEvents.map((event) => (
                <Marker
                    key={`event-${event.id}`}
                    position={[event.region.latitude, event.region.longitude]}
                    icon={createEventIcon(event.status)}
                >
                    <Popup>
                        <div className="min-w-[220px]">
                            <div className="flex items-center gap-2 mb-2">
                                <div className={`w-8 h-8 rounded-lg ${event.status === 'ongoing' ? 'bg-blue-500' : 'bg-purple-500'} flex items-center justify-center`}>
                                    <Calendar className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900">{event.title}</p>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${event.status === 'ongoing' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                        {event.status === 'ongoing' ? 'Berlangsung' : 'Akan Datang'}
                                    </span>
                                </div>
                            </div>
                            <p className="text-xs text-slate-600 mb-2">{event.description}</p>
                            <div className="flex items-center gap-4 text-xs text-slate-500">
                                <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {new Date(event.startDate).toLocaleDateString('id-ID')}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Users className="w-3 h-3" />
                                    {event.currentParticipants}/{event.maxParticipants}
                                </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-2">📍 {event.location}</p>
                        </div>
                    </Popup>
                </Marker>
            ))}

            {/* Green Space Markers */}
            {validGreenSpaces.map((gs) => (
                <Marker
                    key={`gs-${gs.id}`}
                    position={[gs.region.latitude, gs.region.longitude]}
                    icon={createGreenSpaceIcon(gs.greenPercentage)}
                >
                    <Popup>
                        <div className="min-w-[200px]">
                            <div className="flex items-center gap-2 mb-2">
                                <div className={`w-8 h-8 rounded-lg ${gs.greenPercentage >= 30 ? 'bg-teal-500' : 'bg-amber-500'} flex items-center justify-center`}>
                                    <Droplets className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900">{gs.region.name}</p>
                                    <p className="text-xs text-slate-500">Ruang Terbuka Hijau</p>
                                </div>
                            </div>
                            <div className="mb-2">
                                <div className="flex justify-between text-xs mb-1">
                                    <span>RTH</span>
                                    <span className="font-bold">{gs.greenPercentage.toFixed(1)}%</span>
                                </div>
                                <div className="w-full h-2 bg-slate-100 rounded-full">
                                    <div
                                        className={`h-full rounded-full ${gs.greenPercentage >= 30 ? 'bg-teal-500' : 'bg-amber-500'}`}
                                        style={{ width: `${Math.min(100, (gs.greenPercentage / 30) * 100)}%` }}
                                    />
                                </div>
                            </div>
                            <div className="flex gap-4 text-xs text-slate-600">
                                <span>🌳 {gs.treeCount.toLocaleString()} pohon</span>
                                <span>🏞️ {gs.parkCount} taman</span>
                            </div>
                            {gs.recommendation && (
                                <p className="text-xs text-slate-500 mt-2 italic">💡 {gs.recommendation}</p>
                            )}
                        </div>
                    </Popup>
                </Marker>
            ))}

            {/* Legend */}
            <div className="leaflet-bottom leaflet-left">
                <div className="leaflet-control bg-white/95 backdrop-blur-sm rounded-lg p-3 shadow-xl m-4">
                    <p className="text-xs font-bold text-slate-700 mb-2">Legenda Peta</p>
                    <div className="space-y-2">
                        <div>
                            <p className="text-[10px] font-medium text-slate-600 mb-1">Pohon</p>
                            <div className="flex gap-2">
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-full bg-lime-500" />
                                    <span className="text-[10px]">Baru</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-full bg-green-500" />
                                    <span className="text-[10px]">Tumbuh</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-full bg-emerald-600" />
                                    <span className="text-[10px]">Dewasa</span>
                                </div>
                            </div>
                        </div>
                        <div>
                            <p className="text-[10px] font-medium text-slate-600 mb-1">Event</p>
                            <div className="flex gap-2">
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded bg-purple-500" />
                                    <span className="text-[10px]">Mendatang</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded bg-blue-500" />
                                    <span className="text-[10px]">Berlangsung</span>
                                </div>
                            </div>
                        </div>
                        <div>
                            <p className="text-[10px] font-medium text-slate-600 mb-1">RTH</p>
                            <div className="flex gap-2">
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-full bg-teal-500" />
                                    <span className="text-[10px]">≥30%</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                                    <span className="text-[10px]">&lt;30%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </MapContainer>
    )
}
