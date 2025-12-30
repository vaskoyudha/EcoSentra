'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import {
    MousePointer2,
    Database,
    Trash2,
    FileText,
    Check,
    Brain,
    Sparkles,
    Lightbulb
} from 'lucide-react'

// Animation step configuration
interface AnimationStep {
    phase: 'loading' | 'processing' | 'generating' | 'complete'
    duration: number
}

const animationSteps: AnimationStep[] = [
    { phase: 'loading', duration: 3000 },
    { phase: 'processing', duration: 3000 },
    { phase: 'generating', duration: 3500 },
    { phase: 'complete', duration: 2500 },
]

const dataSources = [
    { icon: Database, label: 'Data Sensor' },
    { icon: Trash2, label: 'Data Sampah' },
    { icon: FileText, label: 'Laporan Warga' },
]

const insightText = "Berdasarkan analisis, kualitas udara menunjukkan tren positif..."

export function AIProcessAnimation() {
    const [currentPhase, setCurrentPhase] = useState<'loading' | 'processing' | 'generating' | 'complete'>('loading')
    const [dataLoaded, setDataLoaded] = useState<boolean[]>([false, false, false])
    const [progress, setProgress] = useState(0)
    const [typedText, setTypedText] = useState('')
    const [showComplete, setShowComplete] = useState(false)

    useEffect(() => {
        let stepIndex = 0
        let charIndex = 0
        let typingInterval: NodeJS.Timeout | null = null
        let progressInterval: NodeJS.Timeout | null = null

        const runAnimation = () => {
            if (stepIndex >= animationSteps.length) {
                // Reset animation
                setTimeout(() => {
                    stepIndex = 0
                    charIndex = 0
                    setDataLoaded([false, false, false])
                    setProgress(0)
                    setTypedText('')
                    setShowComplete(false)
                    setCurrentPhase('loading')
                    runAnimation()
                }, 1500)
                return
            }

            const step = animationSteps[stepIndex]
            setCurrentPhase(step.phase)

            if (step.phase === 'loading') {
                // Load data sources one by one
                dataSources.forEach((_, i) => {
                    setTimeout(() => {
                        setDataLoaded(prev => {
                            const newState = [...prev]
                            newState[i] = true
                            return newState
                        })
                    }, (i + 1) * 800)
                })
            }

            if (step.phase === 'processing') {
                // Animate progress bar
                setProgress(0)
                progressInterval = setInterval(() => {
                    setProgress(prev => {
                        if (prev >= 100) {
                            if (progressInterval) clearInterval(progressInterval)
                            return 100
                        }
                        return prev + 4
                    })
                }, 100)
            }

            if (step.phase === 'generating') {
                // Typing effect
                charIndex = 0
                typingInterval = setInterval(() => {
                    if (charIndex < insightText.length) {
                        setTypedText(insightText.slice(0, charIndex + 1))
                        charIndex++
                    } else {
                        if (typingInterval) clearInterval(typingInterval)
                    }
                }, 60)
            }

            if (step.phase === 'complete') {
                setShowComplete(true)
            }

            setTimeout(() => {
                stepIndex++
                runAnimation()
            }, step.duration)
        }

        const timer = setTimeout(runAnimation, 500)

        return () => {
            clearTimeout(timer)
            if (typingInterval) clearInterval(typingInterval)
            if (progressInterval) clearInterval(progressInterval)
        }
    }, [])

    return (
        <div className="relative w-80 h-[340px]">
            {/* Window Frame */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="relative w-full h-full bg-slate-900/90 backdrop-blur-xl rounded-xl border border-white/20 shadow-2xl shadow-black/50 overflow-hidden"
            >
                {/* Title Bar */}
                <div className="flex items-center gap-2 px-3 py-2 bg-slate-800/80 border-b border-white/10">
                    <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                    </div>
                    <span className="text-[10px] text-white/60 flex-1 text-center">
                        AI Analysis - EcoSentra
                    </span>
                </div>

                {/* Content */}
                <div className="p-3 space-y-3">
                    {/* Phase 1: Data Loading */}
                    <div className="space-y-1.5">
                        <div className="text-[10px] text-white/60 flex items-center gap-1">
                            <Database className="w-3 h-3" />
                            Mengumpulkan Data
                        </div>
                        <div className="space-y-1">
                            {dataSources.map((source, i) => {
                                const Icon = source.icon
                                return (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0.5 }}
                                        animate={{
                                            opacity: dataLoaded[i] ? 1 : 0.5,
                                            backgroundColor: dataLoaded[i] ? 'rgba(16, 185, 129, 0.1)' : 'transparent'
                                        }}
                                        className="flex items-center justify-between px-2 py-1 rounded bg-slate-800/40 text-[9px]"
                                    >
                                        <div className="flex items-center gap-1.5 text-white/70">
                                            <Icon className="w-3 h-3" />
                                            {source.label}
                                        </div>
                                        {dataLoaded[i] ? (
                                            <motion.div
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                className="text-emerald-400"
                                            >
                                                <Check className="w-3 h-3" />
                                            </motion.div>
                                        ) : (
                                            <div className="w-3 h-3 border border-white/20 rounded-full" />
                                        )}
                                    </motion.div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Phase 2: AI Processing */}
                    <div className="space-y-1.5">
                        <div className="text-[10px] text-white/60 flex items-center gap-1">
                            <Brain className="w-3 h-3" />
                            AI Processing
                        </div>
                        <div className="px-2 py-2 bg-slate-800/40 rounded">
                            <div className="flex items-center justify-between text-[9px] mb-1">
                                <span className="text-white/60">
                                    {currentPhase === 'processing' ? 'Menganalisis...' :
                                        progress >= 100 ? 'Selesai' : 'Menunggu data'}
                                </span>
                                <span className="text-emerald-400">{progress}%</span>
                            </div>
                            <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                                <motion.div
                                    animate={{ width: `${progress}%` }}
                                    transition={{ duration: 0.1 }}
                                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                                />
                            </div>
                            {currentPhase === 'processing' && (
                                <motion.div
                                    animate={{ opacity: [0.5, 1, 0.5] }}
                                    transition={{ repeat: Infinity, duration: 1.5 }}
                                    className="flex items-center gap-1 mt-1.5"
                                >
                                    <Brain className="w-3 h-3 text-purple-400" />
                                    <span className="text-[8px] text-purple-300">Neural network active</span>
                                </motion.div>
                            )}
                        </div>
                    </div>

                    {/* Phase 3: Generating Insight */}
                    <div className="space-y-1.5">
                        <div className="text-[10px] text-white/60 flex items-center gap-1">
                            <Lightbulb className="w-3 h-3" />
                            Insight
                        </div>
                        <div className="px-2 py-1.5 bg-slate-800/40 rounded min-h-[40px]">
                            <span className="text-[9px] text-white/80">
                                {typedText}
                                {currentPhase === 'generating' && (
                                    <motion.span
                                        animate={{ opacity: [1, 0] }}
                                        transition={{ repeat: Infinity, duration: 0.5 }}
                                        className="text-emerald-400"
                                    >
                                        |
                                    </motion.span>
                                )}
                            </span>
                        </div>
                    </div>

                    {/* Phase 4: Complete */}
                    <motion.div
                        animate={{
                            opacity: showComplete ? 1 : 0.3,
                            scale: showComplete ? 1 : 0.95
                        }}
                        className="flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg text-[11px] font-medium text-white shadow-lg"
                    >
                        {showComplete ? (
                            <>
                                <Sparkles className="w-3 h-3" />
                                3 Rekomendasi Tersedia
                            </>
                        ) : (
                            <span className="text-white/60">Menunggu analisis...</span>
                        )}
                    </motion.div>
                </div>

                {/* Success Overlay */}
                <AnimatePresence>
                    {showComplete && (
                        <>
                            {/* Sparkle particles */}
                            {[...Array(6)].map((_, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ scale: 0, x: 160, y: 160 }}
                                    animate={{
                                        scale: [0, 1.5, 0],
                                        x: 160 + Math.cos(i * 60 * Math.PI / 180) * 80,
                                        y: 160 + Math.sin(i * 60 * Math.PI / 180) * 80,
                                    }}
                                    transition={{ duration: 0.8, delay: i * 0.1 }}
                                    className="absolute w-2 h-2 bg-yellow-400 rounded-full pointer-events-none"
                                />
                            ))}
                        </>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    )
}
