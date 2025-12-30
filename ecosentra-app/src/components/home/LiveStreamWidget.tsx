'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    AlertTriangle,
    Wind,
    Leaf,
    FileText,
    TrendingUp,
    TrendingDown,
    Award,
    MapPin,
    Users,
    CheckCircle
} from 'lucide-react'

// Mock activity data
const mockActivities = [
    {
        id: 1,
        type: 'report',
        icon: FileText,
        message: 'Laporan baru: Pencemaran sungai di Jakut',
        time: '2 menit lalu',
        color: 'from-blue-500 to-cyan-500',
    },
    {
        id: 2,
        type: 'aqi',
        icon: Wind,
        message: 'AQI Jakarta Selatan: 45 (Baik)',
        time: '5 menit lalu',
        color: 'from-emerald-500 to-green-500',
        trend: 'down',
    },
    {
        id: 3,
        type: 'alert',
        icon: AlertTriangle,
        message: 'Peringatan dini: Suhu meningkat di Jakpus',
        time: '8 menit lalu',
        color: 'from-amber-500 to-orange-500',
    },
    {
        id: 4,
        type: 'level',
        icon: Award,
        message: 'EcoHero123 naik ke Level Guardian!',
        time: '12 menit lalu',
        color: 'from-purple-500 to-pink-500',
    },
    {
        id: 5,
        type: 'green',
        icon: Leaf,
        message: 'Aksi Hijau: 50 pohon ditanam di Jakbar',
        time: '15 menit lalu',
        color: 'from-green-500 to-emerald-500',
    },
    {
        id: 6,
        type: 'aqi',
        icon: Wind,
        message: 'AQI Jakarta Timur: 78 (Sedang)',
        time: '18 menit lalu',
        color: 'from-yellow-500 to-amber-500',
        trend: 'up',
    },
    {
        id: 7,
        type: 'report',
        icon: FileText,
        message: 'Laporan ditindaklanjuti: Sampah ilegal',
        time: '22 menit lalu',
        color: 'from-teal-500 to-cyan-500',
    },
    {
        id: 8,
        type: 'community',
        icon: Users,
        message: '15 warga bergabung dengan EcoSentra hari ini',
        time: '30 menit lalu',
        color: 'from-indigo-500 to-blue-500',
    },
]

interface ActivityItemProps {
    activity: typeof mockActivities[0]
    isNew?: boolean
}

function ActivityItem({ activity, isNew }: ActivityItemProps) {
    const Icon = activity.icon

    return (
        <motion.div
            initial={{ opacity: 0, x: -20, height: 0 }}
            animate={{ opacity: 1, x: 0, height: 'auto' }}
            exit={{ opacity: 0, x: 20, height: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className={`relative flex items-start gap-3 p-3 rounded-xl bg-white/80 backdrop-blur-sm border ${isNew ? 'border-emerald-200 shadow-md shadow-emerald-100' : 'border-slate-100'} group hover:bg-white transition-all`}
        >
            {/* New badge */}
            {isNew && (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full shadow-lg"
                />
            )}

            {/* Icon */}
            <div className={`flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br ${activity.color} flex items-center justify-center shadow-sm`}>
                <Icon className="w-4 h-4 text-white" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-700 leading-snug line-clamp-2">
                    {activity.message}
                </p>
                <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-slate-400">{activity.time}</span>
                    {activity.trend && (
                        <span className={`flex items-center text-[10px] ${activity.trend === 'down' ? 'text-emerald-500' : 'text-amber-500'}`}>
                            {activity.trend === 'down' ? (
                                <TrendingDown className="w-3 h-3 mr-0.5" />
                            ) : (
                                <TrendingUp className="w-3 h-3 mr-0.5" />
                            )}
                            {activity.trend === 'down' ? 'Membaik' : 'Naik'}
                        </span>
                    )}
                </div>
            </div>
        </motion.div>
    )
}

export default function LiveStreamWidget() {
    const [activities, setActivities] = useState(mockActivities.slice(0, 4))
    const [newItemId, setNewItemId] = useState<number | null>(null)
    const [isPaused, setIsPaused] = useState(false)

    // Cycle through activities to simulate real-time updates
    useEffect(() => {
        if (isPaused) return

        const interval = setInterval(() => {
            setActivities(prev => {
                // Find a random activity not currently shown
                const currentIds = prev.map(a => a.id)
                const available = mockActivities.filter(a => !currentIds.includes(a.id))

                if (available.length === 0) {
                    // Reset by shuffling
                    const shuffled = [...mockActivities].sort(() => Math.random() - 0.5)
                    return shuffled.slice(0, 4)
                }

                // Add new item to top, remove last
                const newItem = available[Math.floor(Math.random() * available.length)]
                setNewItemId(newItem.id)

                // Clear "new" status after animation
                setTimeout(() => setNewItemId(null), 2000)

                return [newItem, ...prev.slice(0, 3)]
            })
        }, 4000)

        return () => clearInterval(interval)
    }, [isPaused])

    return (
        <div
            className="relative bg-gradient-to-br from-slate-50 to-emerald-50/50 rounded-2xl overflow-hidden border border-slate-200 shadow-lg"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-white/80 backdrop-blur-sm border-b border-slate-100">
                <div className="flex items-center gap-2">
                    <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-2 h-2 bg-emerald-500 rounded-full"
                    />
                    <span className="text-sm font-semibold text-slate-700">Aktivitas Terkini</span>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${isPaused ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    {isPaused ? 'Paused' : 'Live'}
                </span>
            </div>

            {/* Activity List */}
            <div className="p-3 space-y-2 max-h-80 overflow-hidden">
                <AnimatePresence mode="popLayout">
                    {activities.map((activity) => (
                        <ActivityItem
                            key={activity.id}
                            activity={activity}
                            isNew={activity.id === newItemId}
                        />
                    ))}
                </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="px-4 py-2 bg-white/60 backdrop-blur-sm border-t border-slate-100 text-center">
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="text-xs text-emerald-600 font-medium hover:text-emerald-700 transition-colors"
                >
                    Lihat semua aktivitas →
                </motion.button>
            </div>

            {/* Gradient fade at bottom */}
            <div className="absolute bottom-10 left-0 right-0 h-8 bg-gradient-to-t from-slate-50 to-transparent pointer-events-none" />
        </div>
    )
}
