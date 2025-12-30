'use client'

import { useState, useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion'
import {
    Award,
    Star,
    TrendingUp,
    Leaf,
    Shield,
    Zap,
    Crown
} from 'lucide-react'

// Badge levels configuration
const levels = [
    { level: 1, name: 'Pemula', color: 'from-slate-400 to-slate-500', icon: Leaf, points: 0 },
    { level: 2, name: 'Explorer', color: 'from-emerald-400 to-green-500', icon: Leaf, points: 100 },
    { level: 3, name: 'Guardian', color: 'from-teal-400 to-cyan-500', icon: Shield, points: 500 },
    { level: 4, name: 'Champion', color: 'from-blue-400 to-indigo-500', icon: Star, points: 1000 },
    { level: 5, name: 'Legend', color: 'from-purple-400 to-pink-500', icon: Crown, points: 5000 },
]

export default function GamificationCard() {
    const cardRef = useRef<HTMLDivElement>(null)
    const [isHovered, setIsHovered] = useState(false)

    // Mouse position for parallax
    const mouseX = useMotionValue(0)
    const mouseY = useMotionValue(0)

    // Spring physics for smooth movement
    const springX = useSpring(mouseX, { stiffness: 150, damping: 15 })
    const springY = useSpring(mouseY, { stiffness: 150, damping: 15 })

    // Transform mouse position to rotation
    const rotateX = useTransform(springY, [-0.5, 0.5], [15, -15])
    const rotateY = useTransform(springX, [-0.5, 0.5], [-15, 15])

    // Holographic sheen position
    const sheenX = useTransform(springX, [-0.5, 0.5], ['0%', '100%'])
    const sheenY = useTransform(springY, [-0.5, 0.5], ['0%', '100%'])

    // Handle mouse move
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current) return
        const rect = cardRef.current.getBoundingClientRect()
        const x = (e.clientX - rect.left) / rect.width - 0.5
        const y = (e.clientY - rect.top) / rect.height - 0.5
        mouseX.set(x)
        mouseY.set(y)
    }

    const handleMouseLeave = () => {
        mouseX.set(0)
        mouseY.set(0)
        setIsHovered(false)
    }

    // Demo user data
    const user = {
        name: 'EcoHero',
        level: levels[2], // Guardian
        points: 742,
        nextLevel: levels[3],
        badges: 12,
        reports: 28,
        streak: 7,
    }

    const progressPercent = ((user.points - user.level.points) / (user.nextLevel.points - user.level.points)) * 100
    const LevelIcon = user.level.icon

    return (
        <div className="relative flex items-center justify-center p-8">
            {/* Ambient glow behind card */}
            <motion.div
                className={`absolute w-72 h-96 bg-gradient-to-br ${user.level.color} rounded-3xl blur-3xl opacity-30`}
                animate={{
                    scale: isHovered ? 1.1 : 1,
                    opacity: isHovered ? 0.4 : 0.25
                }}
                transition={{ duration: 0.3 }}
            />

            {/* 3D Card Container */}
            <motion.div
                ref={cardRef}
                className="relative w-72 cursor-pointer perspective-1000"
                style={{
                    rotateX,
                    rotateY,
                    transformStyle: 'preserve-3d',
                }}
                onMouseMove={handleMouseMove}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={handleMouseLeave}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
            >
                {/* Main Card */}
                <div className={`relative bg-gradient-to-br ${user.level.color} rounded-3xl p-[2px] shadow-2xl overflow-hidden`}>
                    {/* Holographic sheen overlay */}
                    <motion.div
                        className="absolute inset-0 opacity-0 pointer-events-none z-10"
                        style={{
                            background: `radial-gradient(circle at ${sheenX} ${sheenY}, rgba(255,255,255,0.4), transparent 50%)`,
                            opacity: isHovered ? 0.8 : 0,
                        }}
                    />

                    {/* Rainbow holographic effect */}
                    <motion.div
                        className="absolute inset-0 pointer-events-none z-10"
                        style={{
                            background: `linear-gradient(
                105deg,
                transparent 20%,
                rgba(255,100,100,0.1) 25%,
                rgba(255,255,100,0.1) 30%,
                rgba(100,255,100,0.1) 35%,
                rgba(100,255,255,0.1) 40%,
                rgba(100,100,255,0.1) 45%,
                rgba(255,100,255,0.1) 50%,
                transparent 55%
              )`,
                            backgroundSize: '200% 100%',
                            backgroundPosition: `${sheenX} 0`,
                            opacity: isHovered ? 0.6 : 0,
                        }}
                    />

                    {/* Inner card content */}
                    <div className="relative bg-slate-900/95 backdrop-blur-xl rounded-[22px] p-6 overflow-hidden">
                        {/* Sparkle effects */}
                        {isHovered && (
                            <>
                                {[...Array(6)].map((_, i) => (
                                    <motion.div
                                        key={i}
                                        className="absolute w-1 h-1 bg-white rounded-full"
                                        initial={{ opacity: 0 }}
                                        animate={{
                                            opacity: [0, 1, 0],
                                            scale: [0, 1, 0],
                                        }}
                                        transition={{
                                            duration: 1.5,
                                            repeat: Infinity,
                                            delay: i * 0.2,
                                        }}
                                        style={{
                                            left: `${20 + Math.random() * 60}%`,
                                            top: `${20 + Math.random() * 60}%`,
                                        }}
                                    />
                                ))}
                            </>
                        )}

                        {/* Header: Badge & Level */}
                        <div className="flex items-center justify-between mb-6">
                            <motion.div
                                className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${user.level.color} flex items-center justify-center shadow-lg`}
                                style={{ transformStyle: 'preserve-3d', translateZ: 30 }}
                                animate={{
                                    rotateY: isHovered ? [0, 10, -10, 0] : 0,
                                }}
                                transition={{ duration: 2, repeat: isHovered ? Infinity : 0 }}
                            >
                                <LevelIcon className="w-8 h-8 text-white drop-shadow-lg" />
                            </motion.div>

                            <div className="text-right">
                                <div className="text-xs text-slate-400 uppercase tracking-wider">Level {user.level.level}</div>
                                <div className={`text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r ${user.level.color}`}>
                                    {user.level.name}
                                </div>
                            </div>
                        </div>

                        {/* User Name */}
                        <div className="mb-6">
                            <div className="text-2xl font-bold text-white mb-1">{user.name}</div>
                            <div className="text-sm text-slate-400">@ecohero_jkt</div>
                        </div>

                        {/* Progress to Next Level */}
                        <div className="mb-6">
                            <div className="flex justify-between text-xs text-slate-400 mb-2">
                                <span>{user.points} XP</span>
                                <span>{user.nextLevel.points} XP</span>
                            </div>
                            <div className="relative h-2 bg-slate-800 rounded-full overflow-hidden">
                                <motion.div
                                    className={`absolute inset-y-0 left-0 bg-gradient-to-r ${user.level.color} rounded-full`}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progressPercent}%` }}
                                    transition={{ duration: 1, delay: 0.3 }}
                                />
                                {/* Shimmer on progress bar */}
                                <motion.div
                                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                                    animate={{ x: ['-100%', '200%'] }}
                                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                                />
                            </div>
                            <div className="text-center text-xs text-slate-500 mt-2">
                                {user.nextLevel.points - user.points} XP ke {user.nextLevel.name}
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-3 gap-3">
                            <motion.div
                                className="text-center p-3 bg-slate-800/50 rounded-xl"
                                whileHover={{ scale: 1.05, backgroundColor: 'rgba(30,41,59,0.8)' }}
                            >
                                <Award className="w-5 h-5 text-amber-400 mx-auto mb-1" />
                                <div className="text-lg font-bold text-white">{user.badges}</div>
                                <div className="text-[10px] text-slate-500">Badge</div>
                            </motion.div>
                            <motion.div
                                className="text-center p-3 bg-slate-800/50 rounded-xl"
                                whileHover={{ scale: 1.05, backgroundColor: 'rgba(30,41,59,0.8)' }}
                            >
                                <TrendingUp className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                                <div className="text-lg font-bold text-white">{user.reports}</div>
                                <div className="text-[10px] text-slate-500">Laporan</div>
                            </motion.div>
                            <motion.div
                                className="text-center p-3 bg-slate-800/50 rounded-xl"
                                whileHover={{ scale: 1.05, backgroundColor: 'rgba(30,41,59,0.8)' }}
                            >
                                <Zap className="w-5 h-5 text-orange-400 mx-auto mb-1" />
                                <div className="text-lg font-bold text-white">{user.streak}🔥</div>
                                <div className="text-[10px] text-slate-500">Streak</div>
                            </motion.div>
                        </div>

                        {/* CTA Button */}
                        <motion.button
                            className={`w-full mt-6 py-3 rounded-xl bg-gradient-to-r ${user.level.color} text-white font-bold shadow-lg`}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            Lihat Profil
                        </motion.button>
                    </div>
                </div>

                {/* Floating particles around card when hovered */}
                <AnimatePresence>
                    {isHovered && (
                        <>
                            {[...Array(4)].map((_, i) => (
                                <motion.div
                                    key={i}
                                    className="absolute w-2 h-2 bg-white/50 rounded-full"
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{
                                        opacity: [0, 1, 0],
                                        scale: [0, 1, 0],
                                        x: [0, (i % 2 === 0 ? 30 : -30)],
                                        y: [0, (i < 2 ? -30 : 30)],
                                    }}
                                    exit={{ opacity: 0 }}
                                    transition={{
                                        duration: 1.5,
                                        repeat: Infinity,
                                        delay: i * 0.3,
                                    }}
                                    style={{
                                        left: '50%',
                                        top: '50%',
                                    }}
                                />
                            ))}
                        </>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    )
}
