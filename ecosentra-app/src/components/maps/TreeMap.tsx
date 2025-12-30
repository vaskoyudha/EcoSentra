'use client'

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect } from 'react'
import { TreePine, Calendar, MapPin, Leaf, Wind } from 'lucide-react'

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
    tempReduction: number
}

interface TreeMapProps {
    trees: PlantedTree[]
}

// Custom tree icons based on status
const createTreeIcon = (status: string) => {
    let color = '#22c55e' // green
    if (status === 'growing') color = '#84cc16'
    if (status === 'mature') color = '#059669'

    return L.divIcon({
        className: 'custom-tree-marker',
        html: `
            <div style="
                width: 36px;
                height: 36px;
                background: ${color};
                border-radius: 50% 50% 50% 0;
                transform: rotate(-45deg);
                border: 3px solid white;
                box-shadow: 0 4px 10px rgba(0,0,0,0.3);
                display: flex;
                align-items: center;
                justify-content: center;
            ">
                <svg style="transform: rotate(45deg); width: 18px; height: 18px; color: white;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                </svg>
            </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
        popupAnchor: [0, -36]
    })
}

// Auto-fit map bounds to tree locations
function FitBounds({ trees }: { trees: PlantedTree[] }) {
    const map = useMap()

    useEffect(() => {
        const validTrees = trees.filter(t => t.latitude && t.longitude)
        if (validTrees.length > 0) {
            const bounds = L.latLngBounds(validTrees.map(t => [t.latitude!, t.longitude!]))
            map.fitBounds(bounds, { padding: [50, 50] })
        }
    }, [map, trees])

    return null
}

export default function TreeMap({ trees }: TreeMapProps) {
    const validTrees = trees.filter(t => t.latitude && t.longitude)

    // Default center (Jakarta)
    const defaultCenter: [number, number] = [-6.2088, 106.8456]

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'mature': return 'Dewasa'
            case 'growing': return 'Bertumbuh'
            default: return 'Baru Tanam'
        }
    }

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'mature': return 'bg-emerald-100 text-emerald-700'
            case 'growing': return 'bg-green-100 text-green-700'
            default: return 'bg-lime-100 text-lime-700'
        }
    }

    return (
        <MapContainer
            center={defaultCenter}
            zoom={11}
            style={{ height: '100%', width: '100%' }}
            className="rounded-xl z-0"
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <FitBounds trees={validTrees} />

            {validTrees.map((tree) => (
                <Marker
                    key={tree.id}
                    position={[tree.latitude!, tree.longitude!]}
                    icon={createTreeIcon(tree.status)}
                >
                    <Popup className="tree-popup">
                        <div className="min-w-[220px] p-1">
                            {/* Header */}
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                                    <TreePine className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">{tree.nickname || tree.treeSpecies}</h3>
                                    <p className="text-xs text-slate-500">{tree.treeSpecies}</p>
                                </div>
                            </div>

                            {/* Status Badge */}
                            <div className="mb-3">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusStyle(tree.status)}`}>
                                    {getStatusLabel(tree.status)}
                                </span>
                            </div>

                            {/* Info */}
                            <div className="space-y-1 text-xs text-slate-600 mb-3">
                                <p className="flex items-center gap-2">
                                    <MapPin className="w-3 h-3 text-emerald-500" />
                                    {tree.region.name}
                                </p>
                                <p className="flex items-center gap-2">
                                    <Calendar className="w-3 h-3 text-emerald-500" />
                                    {new Date(tree.plantedAt).toLocaleDateString('id-ID')}
                                </p>
                            </div>

                            {/* Impact Stats */}
                            <div className="grid grid-cols-3 gap-2 p-2 bg-emerald-50 rounded-lg text-center">
                                <div>
                                    <div className="flex items-center justify-center gap-1">
                                        <Leaf className="w-3 h-3 text-emerald-600" />
                                        <span className="font-bold text-emerald-700">{tree.estimatedCO2.toFixed(1)}</span>
                                    </div>
                                    <p className="text-[10px] text-slate-500">kg CO₂</p>
                                </div>
                                <div>
                                    <div className="flex items-center justify-center gap-1">
                                        <Wind className="w-3 h-3 text-blue-600" />
                                        <span className="font-bold text-blue-700">{tree.estimatedO2.toFixed(1)}</span>
                                    </div>
                                    <p className="text-[10px] text-slate-500">kg O₂</p>
                                </div>
                                <div>
                                    <span className="font-bold text-slate-700">{tree.height.toFixed(0)}</span>
                                    <p className="text-[10px] text-slate-500">cm</p>
                                </div>
                            </div>

                            {/* Planted By */}
                            <p className="text-xs text-slate-400 mt-2 text-center">
                                Ditanam oleh: {tree.user.name}
                            </p>
                        </div>
                    </Popup>
                </Marker>
            ))}

            {/* Legend */}
            <div className="leaflet-bottom leaflet-left">
                <div className="leaflet-control bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg m-4">
                    <p className="text-xs font-semibold text-slate-700 mb-2">Status Pohon</p>
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-lime-500" />
                            <span className="text-xs text-slate-600">Baru Tanam</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-500" />
                            <span className="text-xs text-slate-600">Bertumbuh</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-emerald-600" />
                            <span className="text-xs text-slate-600">Dewasa</span>
                        </div>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2">Total: {validTrees.length} pohon</p>
                </div>
            </div>
        </MapContainer>
    )
}
