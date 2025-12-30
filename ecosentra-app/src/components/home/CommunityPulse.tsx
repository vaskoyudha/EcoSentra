'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Radio,
    MapPin,
    Users,
    FileText,
    TrendingUp,
    Bell,
    Leaf,
    Zap
} from 'lucide-react'

// Event types that appear on the radar
const eventTypes = [
    { type: 'report', icon: FileText, color: 'bg-blue-500', label: 'Laporan Baru' },
    { type: 'aqi', icon: TrendingUp, color: 'bg-emerald-500', label: 'Update AQI' },
    { type: 'user', icon: Users, color: 'bg-purple-500', label: 'User Baru' },
    { type: 'alert', icon: Bell, color: 'bg-amber-500', label: 'Peringatan' },
    { type: 'green', icon: Leaf, color: 'bg-green-500', label: 'Aksi Hijau' },
    { type: 'activity', icon: Zap, color: 'bg-cyan-500', label: 'Aktivitas' },
]

// Generate random blip position
const generateBlip = () => {
    const angle = Math.random() * 360
    const distance = 20 + Math.random() * 35 // 20-55% from center
    const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)]

    return {
        id: Date.now() + Math.random(),
        x: 50 + distance * Math.cos((angle * Math.PI) / 180),
        y: 50 + distance * Math.sin((angle * Math.PI) / 180),
        ...eventType,
    }
}

interface Blip {
    id: number
    x: number
    y: number
    type: string
    icon: typeof FileText
    color: string
    label: string
}

export default function CommunityPulse() {
    const [blips, setBlips] = useState<Blip[]>([])
    const [totalEvents, setTotalEvents] = useState(247)

    // Add new blips periodically
    useEffect(() => {
        // Initial blips
        const initial = Array.from({ length: 5 }, generateBlip)
        setBlips(initial)

        const interval = setInterval(() => {
            setBlips(prev => {
                const newBlip = generateBlip()
                const updated = [...prev, newBlip].slice(-8) // Keep max 8 blips
                return updated
            })
            setTotalEvents(prev => prev + 1)
        }, 2500)

        return () => clearInterval(interval)
    }, [])

    return (
        <div className="relative bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 border border-slate-700 shadow-2xl overflow-hidden">
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 rounded-3xl" />

            {/* Header */}
            <div className="relative flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                        <Radio className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-white font-bold">Community Pulse</h3>
                        <p className="text-slate-400 text-xs">Aktivitas real-time</p>
                    </div>
                </div>
                <div className="text-right">
                    <motion.div
                        className="text-2xl font-bold text-emerald-400"
                        key={totalEvents}
                        initial={{ scale: 1.2 }}
                        animate={{ scale: 1 }}
                    >
                        {totalEvents}
                    </motion.div>
                    <div className="text-xs text-slate-500">events/hari</div>
                </div>
            </div>

            {/* Radar Container */}
            <div className="relative aspect-square max-w-xs mx-auto">
                {/* Radar circles */}
                {[1, 2, 3].map((ring) => (
                    <div
                        key={ring}
                        className="absolute inset-0 m-auto rounded-full border border-emerald-500/20"
                        style={{
                            width: `${ring * 33}%`,
                            height: `${ring * 33}%`,
                        }}
                    />
                ))}

                {/* Crosshairs */}
                <div className="absolute top-1/2 left-0 right-0 h-px bg-emerald-500/20" />
                <div className="absolute left-1/2 top-0 bottom-0 w-px bg-emerald-500/20" />

                {/* Radar sweep */}
                <motion.div
                    className="absolute inset-0 origin-center"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                >
                    <div
                        className="absolute top-1/2 left-1/2 w-1/2 h-0.5 origin-left"
                        style={{
                            background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.8), transparent)',
                        }}
                    />
                    {/* Sweep cone */}
                    <div
                        className="absolute top-1/2 left-1/2 w-1/2 h-1/2 origin-top-left -rotate-45"
                        style={{
                            background: 'conic-gradient(from 0deg, rgba(16, 185, 129, 0.3), transparent 60deg)',
                        }}
                    />
                </motion.div>

                {/* Center dot */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-emerald-500 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.6)]">
                    <motion.div
                        className="absolute inset-0 bg-emerald-400 rounded-full"
                        animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    />
                </div>

                {/* Blips */}
                <AnimatePresence>
                    {blips.map((blip) => {
                        const Icon = blip.icon
                        return (
                            <motion.div
                                key={blip.id}
                                className="absolute group"
                                style={{ left: `${blip.x}%`, top: `${blip.y}%` }}
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                transition={{ type: 'spring', stiffness: 300 }}
                            >
                                {/* Blip point */}
                                <motion.div
                                    className={`w-3 h-3 ${blip.color} rounded-full shadow-lg cursor-pointer -translate-x-1/2 -translate-y-1/2`}
                                    animate={{
                                        boxShadow: ['0 0 0 0 rgba(255,255,255,0.4)', '0 0 0 8px rgba(255,255,255,0)', '0 0 0 0 rgba(255,255,255,0.4)']
                                    }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                />

                                {/* Tooltip on hover */}
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-white rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                                    <div className="flex items-center gap-1.5 text-xs">
                                        <Icon className="w-3 h-3 text-slate-600" />
                                        <span className="text-slate-700 font-medium">{blip.label}</span>
                                    </div>
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-white" />
                                </div>
                            </motion.div>
                        )
                    })}
                </AnimatePresence>
            </div>

            {/* Legend */}
            <div className="relative mt-4 flex flex-wrap justify-center gap-3">
                {eventTypes.slice(0, 4).map((type) => (
                    <div key={type.type} className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 ${type.color} rounded-full`} />
                        <span className="text-[10px] text-slate-400">{type.label}</span>
                    </div>
                ))}
            </div>

            {/* Stats bar */}
            <div className="relative mt-4 pt-4 border-t border-slate-700 grid grid-cols-3 gap-2">
                <div className="text-center">
                    <div className="text-lg font-bold text-white">12</div>
                    <div className="text-[10px] text-slate-500">Laporan Hari Ini</div>
                </div>
                <div className="text-center">
                    <div className="text-lg font-bold text-emerald-400">+18%</div>
                    <div className="text-[10px] text-slate-500">Partisipasi</div>
                </div>
                <div className="text-center">
                    <div className="text-lg font-bold text-white">1.2k</div>
                    <div className="text-[10px] text-slate-500">User Aktif</div>
                </div>
            </div>
        </div>
    )
}
