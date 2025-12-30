'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { MapPin, Wind, Droplets, Leaf, AlertTriangle, MousePointer2 } from 'lucide-react'

// Mock location data for the interactive map
const locations = [
    {
        id: 1,
        name: 'Jakarta Pusat',
        x: 45,
        y: 35,
        status: 'warning',
        color: 'from-yellow-400 to-amber-500',
        indicator: 'Kualitas Udara',
        value: 'Sedang (AQI 85)',
        icon: Wind,
    },
    {
        id: 2,
        name: 'Jakarta Selatan',
        x: 55,
        y: 65,
        status: 'good',
        color: 'from-emerald-400 to-green-500',
        indicator: 'Ruang Terbuka Hijau',
        value: 'Baik (32%)',
        icon: Leaf,
    },
    {
        id: 3,
        name: 'Jakarta Utara',
        x: 70,
        y: 25,
        status: 'danger',
        color: 'from-red-400 to-rose-500',
        indicator: 'Kualitas Air',
        value: 'Buruk (Tercemar)',
        icon: Droplets,
    },
    {
        id: 4,
        name: 'Jakarta Barat',
        x: 25,
        y: 50,
        status: 'warning',
        color: 'from-orange-400 to-amber-500',
        indicator: 'Zona Rentan',
        value: 'Waspada',
        icon: AlertTriangle,
    },
]

// Cursor movement sequence
const cursorSequence = [
    { x: 10, y: 80, delay: 0 },      // Start position
    { x: 45, y: 35, delay: 1.5 },    // Move to location 1
    { x: 45, y: 35, delay: 3 },      // Click (pause)
    { x: 70, y: 25, delay: 4.5 },    // Move to location 3
    { x: 70, y: 25, delay: 6 },      // Click (pause)
    { x: 55, y: 65, delay: 7.5 },    // Move to location 2
    { x: 55, y: 65, delay: 9 },      // Click (pause)
    { x: 25, y: 50, delay: 10.5 },   // Move to location 4
    { x: 25, y: 50, delay: 12 },     // Click (pause)
]

export default function HeroMockup() {
    const [activeLocation, setActiveLocation] = useState<number | null>(null)
    const [cursorPosition, setCursorPosition] = useState({ x: 10, y: 80 })
    const [isClicking, setIsClicking] = useState(false)
    const [cycleKey, setCycleKey] = useState(0)

    // Animation cycle
    useEffect(() => {
        const cycleDuration = 14000 // 14 seconds per cycle
        let timeouts: NodeJS.Timeout[] = []

        const runSequence = () => {
            // Reset
            setActiveLocation(null)
            setCursorPosition({ x: 10, y: 80 })
            setIsClicking(false)

            // Schedule cursor movements and clicks
            locations.forEach((loc, index) => {
                const moveDelay = (index + 1) * 2500
                const clickDelay = moveDelay + 500
                const hideDelay = clickDelay + 1500

                // Move cursor
                timeouts.push(setTimeout(() => {
                    setCursorPosition({ x: loc.x, y: loc.y })
                }, moveDelay))

                // Click animation
                timeouts.push(setTimeout(() => {
                    setIsClicking(true)
                    setActiveLocation(loc.id)
                }, clickDelay))

                // Release click
                timeouts.push(setTimeout(() => {
                    setIsClicking(false)
                }, clickDelay + 200))

                // Hide tooltip (except for last one which stays a bit longer)
                if (index < locations.length - 1) {
                    timeouts.push(setTimeout(() => {
                        setActiveLocation(null)
                    }, hideDelay))
                }
            })
        }

        runSequence()

        // Restart cycle
        const cycleInterval = setInterval(() => {
            timeouts.forEach(clearTimeout)
            timeouts = []
            setCycleKey(prev => prev + 1)
            runSequence()
        }, cycleDuration)

        return () => {
            timeouts.forEach(clearTimeout)
            clearInterval(cycleInterval)
        }
    }, [cycleKey])

    return (
        <div className="relative w-full aspect-[4/3] max-w-lg mx-auto">
            {/* Glow effect behind the mockup */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-3xl blur-3xl animate-glow-pulse" />

            {/* Main mockup container */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="relative w-full h-full bg-slate-900/80 backdrop-blur-xl border-2 border-white/20 rounded-3xl overflow-hidden shadow-2xl"
            >
                {/* Browser-like header bar */}
                <div className="absolute top-0 left-0 right-0 h-8 bg-slate-800/90 border-b border-white/10 flex items-center px-3 gap-2 z-20">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                    <div className="flex-1 ml-4 h-5 bg-slate-700/50 rounded-full flex items-center justify-center">
                        <span className="text-[10px] text-slate-400">ecosentra.id/peta</span>
                    </div>
                </div>

                {/* Map content area */}
                <div className="absolute inset-0 pt-8">
                    {/* Stylized map background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900">
                        {/* Grid pattern */}
                        <div
                            className="absolute inset-0 opacity-20"
                            style={{
                                backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)',
                                backgroundSize: '20px 20px'
                            }}
                        />

                        {/* Region shapes (simplified Jakarta map) */}
                        <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 100 100">
                            {/* Abstract region boundaries */}
                            <path
                                d="M20 30 Q50 20, 80 35 L85 55 Q75 70, 50 75 Q30 80, 15 60 Z"
                                fill="none"
                                stroke="rgba(16, 185, 129, 0.5)"
                                strokeWidth="0.5"
                            />
                            <path
                                d="M30 40 L70 40 L65 60 L35 65 Z"
                                fill="rgba(16, 185, 129, 0.1)"
                                stroke="rgba(16, 185, 129, 0.3)"
                                strokeWidth="0.3"
                            />
                            <path
                                d="M40 25 Q60 20, 75 30 L70 45 Q55 40, 45 45 Z"
                                fill="rgba(20, 184, 166, 0.1)"
                                stroke="rgba(20, 184, 166, 0.3)"
                                strokeWidth="0.3"
                            />
                        </svg>

                        {/* Animated wave effect */}
                        <motion.div
                            className="absolute inset-0 bg-gradient-to-t from-teal-500/5 to-transparent"
                            animate={{
                                opacity: [0.3, 0.6, 0.3],
                            }}
                            transition={{
                                duration: 4,
                                repeat: Infinity,
                                ease: "easeInOut"
                            }}
                        />
                    </div>

                    {/* Location markers */}
                    {locations.map((loc) => {
                        const Icon = loc.icon
                        const isActive = activeLocation === loc.id

                        return (
                            <div
                                key={loc.id}
                                className="absolute transform -translate-x-1/2 -translate-y-1/2"
                                style={{ left: `${loc.x}%`, top: `${loc.y}%` }}
                            >
                                {/* Ripple effect when active */}
                                <AnimatePresence>
                                    {isActive && (
                                        <motion.div
                                            initial={{ scale: 0.5, opacity: 0 }}
                                            animate={{ scale: 2, opacity: 0 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 1, repeat: Infinity }}
                                            className={`absolute inset-0 w-8 h-8 -ml-2 -mt-2 rounded-full bg-gradient-to-br ${loc.color}`}
                                        />
                                    )}
                                </AnimatePresence>

                                {/* Marker pin */}
                                <motion.div
                                    initial={{ scale: 0, y: -20 }}
                                    animate={{
                                        scale: isActive ? 1.2 : 1,
                                        y: 0,
                                    }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 400,
                                        damping: 15,
                                        delay: loc.id * 0.2
                                    }}
                                    className={`relative w-8 h-8 rounded-full bg-gradient-to-br ${loc.color} flex items-center justify-center shadow-lg cursor-pointer z-10`}
                                    style={{
                                        boxShadow: isActive
                                            ? `0 0 20px 5px ${loc.status === 'good' ? 'rgba(16,185,129,0.5)' : loc.status === 'warning' ? 'rgba(245,158,11,0.5)' : 'rgba(239,68,68,0.5)'}`
                                            : '0 4px 12px rgba(0,0,0,0.3)'
                                    }}
                                >
                                    <Icon className="w-4 h-4 text-white" />
                                </motion.div>

                                {/* Info tooltip */}
                                <AnimatePresence>
                                    {isActive && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.9 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -10, scale: 0.9 }}
                                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                            className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-40 z-30"
                                        >
                                            <div className="bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-xl border border-slate-200">
                                                <div className="text-xs font-bold text-slate-800 mb-1">{loc.name}</div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <div className={`w-2 h-2 rounded-full bg-gradient-to-br ${loc.color}`} />
                                                    <span className="text-[10px] text-slate-600">{loc.indicator}</span>
                                                </div>
                                                <div className="text-xs font-semibold text-slate-700">{loc.value}</div>
                                                {/* Tooltip arrow */}
                                                <div className="absolute left-1/2 -translate-x-1/2 -bottom-1.5 w-3 h-3 bg-white border-r border-b border-slate-200 transform rotate-45" />
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )
                    })}

                    {/* Animated cursor */}
                    <motion.div
                        className="absolute z-40 pointer-events-none"
                        animate={{
                            left: `${cursorPosition.x}%`,
                            top: `${cursorPosition.y}%`,
                        }}
                        transition={{
                            type: "spring",
                            stiffness: 100,
                            damping: 20,
                            mass: 0.5
                        }}
                        style={{
                            transform: 'translate(-25%, -25%)'
                        }}
                    >
                        <motion.div
                            animate={{
                                scale: isClicking ? 0.85 : 1,
                            }}
                            transition={{ duration: 0.1 }}
                        >
                            <MousePointer2
                                className="w-6 h-6 text-white drop-shadow-lg"
                                fill="white"
                                style={{
                                    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))'
                                }}
                            />
                            {/* Click ripple */}
                            <AnimatePresence>
                                {isClicking && (
                                    <motion.div
                                        initial={{ scale: 0, opacity: 0.8 }}
                                        animate={{ scale: 2, opacity: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute top-0 left-0 w-6 h-6 rounded-full bg-white/50"
                                    />
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </motion.div>

                    {/* Legend */}
                    <div className="absolute bottom-3 left-3 bg-slate-800/80 backdrop-blur-sm rounded-lg p-2 z-20">
                        <div className="flex gap-3 text-[9px] text-white/80">
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 rounded-full bg-gradient-to-br from-emerald-400 to-green-500" />
                                <span>Baik</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500" />
                                <span>Sedang</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 rounded-full bg-gradient-to-br from-red-400 to-rose-500" />
                                <span>Buruk</span>
                            </div>
                        </div>
                    </div>

                    {/* Live indicator badge */}
                    <motion.div
                        className="absolute top-3 right-3 bg-emerald-500/90 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1.5 z-20"
                        animate={{ opacity: [1, 0.7, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        <span className="text-[9px] font-medium text-white">LIVE</span>
                    </motion.div>
                </div>
            </motion.div>

            {/* Floating decorative elements */}
            <motion.div
                className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center shadow-xl z-20"
                animate={{ y: [-10, 10, -10], rotate: [0, 5, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
            >
                <MapPin className="w-8 h-8 text-white" />
            </motion.div>
        </div>
    )
}
