'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { MousePointer2, MapPin, Camera, Check, ChevronDown, Image, FolderOpen } from 'lucide-react'

// Animation step configuration
interface AnimationStep {
    cursorX: number
    cursorY: number
    action: 'move' | 'click' | 'type' | 'drag' | 'success'
    duration: number
}

const animationSteps: AnimationStep[] = [
    { cursorX: 220, cursorY: 85, action: 'move', duration: 800 },      // Move to location dropdown
    { cursorX: 220, cursorY: 85, action: 'click', duration: 600 },     // Click location
    { cursorX: 160, cursorY: 145, action: 'move', duration: 600 },     // Move to textarea
    { cursorX: 160, cursorY: 145, action: 'type', duration: 2500 },    // Type text
    { cursorX: 290, cursorY: 25, action: 'move', duration: 500 },      // Move to folder (outside window)
    { cursorX: 160, cursorY: 210, action: 'drag', duration: 1200 },    // Drag image to upload
    { cursorX: 160, cursorY: 275, action: 'move', duration: 500 },     // Move to submit button
    { cursorX: 160, cursorY: 275, action: 'click', duration: 800 },    // Click submit
    { cursorX: 160, cursorY: 175, action: 'success', duration: 2000 }, // Success
]

const typingText = "Tumpukan sampah plastik..."

export function MiniWindowAnimation() {
    const [currentStep, setCurrentStep] = useState(0)
    const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 })
    const [showRipple, setShowRipple] = useState(false)
    const [ripplePos, setRipplePos] = useState({ x: 0, y: 0 })
    const [typedText, setTypedText] = useState('')
    const [locationSelected, setLocationSelected] = useState(false)
    const [photoUploaded, setPhotoUploaded] = useState(false)
    const [isDraggingImage, setIsDraggingImage] = useState(false)
    const [dragImagePos, setDragImagePos] = useState({ x: 280, y: 30 })
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false)

    useEffect(() => {
        let stepIndex = 0
        let charIndex = 0
        let typingInterval: NodeJS.Timeout | null = null

        const runAnimation = () => {
            if (stepIndex >= animationSteps.length) {
                // Reset animation
                setTimeout(() => {
                    stepIndex = 0
                    charIndex = 0
                    setTypedText('')
                    setLocationSelected(false)
                    setPhotoUploaded(false)
                    setIsDraggingImage(false)
                    setDragImagePos({ x: 280, y: 30 })
                    setIsSubmitting(false)
                    setShowSuccess(false)
                    setCurrentStep(0)
                    runAnimation()
                }, 1500)
                return
            }

            const step = animationSteps[stepIndex]
            setCurrentStep(stepIndex)
            setCursorPos({ x: step.cursorX, y: step.cursorY })

            if (step.action === 'click') {
                setTimeout(() => {
                    setRipplePos({ x: step.cursorX, y: step.cursorY })
                    setShowRipple(true)
                    setTimeout(() => setShowRipple(false), 400)

                    // Handle specific actions
                    if (stepIndex === 1) setLocationSelected(true)
                    if (stepIndex === 7) setIsSubmitting(true)
                }, 100)
            }

            if (step.action === 'type') {
                typingInterval = setInterval(() => {
                    if (charIndex < typingText.length) {
                        setTypedText(typingText.slice(0, charIndex + 1))
                        charIndex++
                    } else {
                        if (typingInterval) clearInterval(typingInterval)
                    }
                }, 80)
            }

            if (step.action === 'drag') {
                // Start dragging image
                setIsDraggingImage(true)
                // Animate image position to upload area
                setTimeout(() => {
                    setDragImagePos({ x: 160, y: 210 })
                }, 100)
                // Drop image after drag completes
                setTimeout(() => {
                    setIsDraggingImage(false)
                    setPhotoUploaded(true)
                    // Trigger ripple at drop location
                    setRipplePos({ x: 160, y: 210 })
                    setShowRipple(true)
                    setTimeout(() => setShowRipple(false), 400)
                }, 800)
            }

            if (step.action === 'success') {
                setIsSubmitting(false)
                setShowSuccess(true)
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
        }
    }, [])

    return (
        <div className="relative w-80 h-80">
            {/* Floating Folder Icon (source of dragged images) */}
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="absolute -top-2 -right-2 z-10"
            >
                <div className="relative">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg shadow-lg flex items-center justify-center">
                        <FolderOpen className="w-5 h-5 text-white" />
                    </div>
                    {/* Folder label */}
                    <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[8px] text-white/60 whitespace-nowrap">
                        Foto
                    </div>
                </div>
            </motion.div>

            {/* Dragging Image Animation */}
            <AnimatePresence>
                {isDraggingImage && (
                    <motion.div
                        initial={{ x: 280, y: 30, opacity: 0, scale: 0.5, rotate: -10 }}
                        animate={{
                            x: dragImagePos.x - 15,
                            y: dragImagePos.y - 15,
                            opacity: 1,
                            scale: 1,
                            rotate: 5
                        }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{
                            type: 'spring',
                            damping: 20,
                            stiffness: 150,
                            duration: 0.8
                        }}
                        className="absolute z-30 pointer-events-none"
                    >
                        {/* Image file card */}
                        <div className="w-12 h-14 bg-white rounded-lg shadow-xl border-2 border-emerald-400 overflow-hidden">
                            {/* Image thumbnail */}
                            <div className="w-full h-8 bg-gradient-to-br from-green-300 to-emerald-400 flex items-center justify-center">
                                <Image className="w-4 h-4 text-white/80" />
                            </div>
                            {/* File info */}
                            <div className="p-1 bg-white">
                                <div className="text-[6px] font-medium text-slate-700 truncate">foto.jpg</div>
                                <div className="text-[5px] text-slate-400">256 KB</div>
                            </div>
                        </div>
                        {/* Drag trail */}
                        <motion.div
                            animate={{
                                opacity: [0.4, 0.1],
                                scale: [1, 0.8]
                            }}
                            transition={{ duration: 0.3, repeat: Infinity }}
                            className="absolute -inset-1 bg-emerald-400/20 rounded-lg blur-sm -z-10"
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Window Frame */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="relative w-full h-full bg-slate-900/90 backdrop-blur-xl rounded-xl border border-white/20 shadow-2xl shadow-black/50 overflow-hidden"
            >
                {/* Title Bar */}
                <div className="flex items-center gap-2 px-3 py-2 bg-slate-800/80 border-b border-white/10">
                    {/* Window dots */}
                    <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                    </div>
                    <span className="text-[10px] text-white/60 flex-1 text-center">
                        Lapor - EcoSentra
                    </span>
                </div>

                {/* Form Content */}
                <div className="p-3 space-y-3">
                    {/* Location Field */}
                    <div className="space-y-1">
                        <div className="flex items-center gap-1 text-[10px] text-white/60">
                            <MapPin className="w-3 h-3" />
                            <span>Lokasi</span>
                        </div>
                        <motion.div
                            animate={locationSelected ? { borderColor: 'rgba(16, 185, 129, 0.5)' } : {}}
                            className="flex items-center justify-between px-2 py-1.5 bg-slate-800/60 rounded-lg border border-white/10 text-[10px]"
                        >
                            <span className={locationSelected ? 'text-white' : 'text-white/40'}>
                                {locationSelected ? 'Jakarta Selatan' : 'Pilih lokasi...'}
                            </span>
                            <ChevronDown className="w-3 h-3 text-white/40" />
                        </motion.div>
                    </div>

                    {/* Description Field */}
                    <div className="space-y-1">
                        <div className="text-[10px] text-white/60">📝 Deskripsi</div>
                        <div className="px-2 py-1.5 bg-slate-800/60 rounded-lg border border-white/10 h-10 overflow-hidden">
                            <motion.span
                                className="text-[10px] text-white/80"
                            >
                                {typedText}
                                {currentStep >= 2 && currentStep <= 3 && (
                                    <motion.span
                                        animate={{ opacity: [1, 0] }}
                                        transition={{ repeat: Infinity, duration: 0.5 }}
                                        className="text-emerald-400"
                                    >
                                        |
                                    </motion.span>
                                )}
                            </motion.span>
                        </div>
                    </div>

                    {/* Photo Upload */}
                    <div className="space-y-1">
                        <div className="flex items-center gap-1 text-[10px] text-white/60">
                            <Camera className="w-3 h-3" />
                            <span>Foto</span>
                        </div>
                        <motion.div
                            animate={photoUploaded ? {
                                borderColor: 'rgba(16, 185, 129, 0.5)',
                                backgroundColor: 'rgba(16, 185, 129, 0.1)'
                            } : isDraggingImage ? {
                                borderColor: 'rgba(59, 130, 246, 0.6)',
                                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                scale: 1.02
                            } : {}}
                            className="relative flex items-center justify-center px-2 py-2 bg-slate-800/60 rounded-lg border border-dashed border-white/20 text-[10px] transition-all"
                        >
                            {photoUploaded ? (
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="flex items-center gap-1 text-emerald-400"
                                >
                                    <div className="w-5 h-5 bg-emerald-500/30 rounded flex items-center justify-center">
                                        <Image className="w-3 h-3" />
                                    </div>
                                    <span>foto.jpg</span>
                                    <Check className="w-3 h-3" />
                                </motion.div>
                            ) : (
                                <span className={isDraggingImage ? 'text-blue-300' : 'text-white/40'}>
                                    {isDraggingImage ? 'Lepaskan di sini...' : 'Drag foto ke sini'}
                                </span>
                            )}

                            {/* Drop zone highlight when dragging */}
                            {isDraggingImage && (
                                <motion.div
                                    animate={{ opacity: [0.3, 0.6, 0.3] }}
                                    transition={{ repeat: Infinity, duration: 1 }}
                                    className="absolute inset-0 rounded-lg border-2 border-blue-400 pointer-events-none"
                                />
                            )}
                        </motion.div>
                    </div>

                    {/* Submit Button */}
                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        animate={isSubmitting ? {
                            backgroundColor: 'rgba(16, 185, 129, 0.3)'
                        } : currentStep >= 6 ? {
                            boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)'
                        } : {}}
                        className="flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg text-[11px] font-medium text-white shadow-lg"
                    >
                        {isSubmitting ? (
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                                className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full"
                            />
                        ) : (
                            <>✉️ Kirim Laporan</>
                        )}
                    </motion.div>
                </div>

                {/* Animated Cursor */}
                <motion.div
                    animate={{ x: cursorPos.x, y: cursorPos.y }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="absolute pointer-events-none z-20"
                    style={{ left: 0, top: 0 }}
                >
                    <div className="relative">
                        <MousePointer2
                            className="w-4 h-4 text-white drop-shadow-lg"
                            fill="white"
                            strokeWidth={1}
                        />
                        {/* Cursor trail */}
                        <motion.div
                            animate={{ scale: [1, 1.5, 0], opacity: [0.5, 0.2, 0] }}
                            transition={{ repeat: Infinity, duration: 1 }}
                            className="absolute -inset-1 bg-emerald-400/30 rounded-full -z-10"
                        />
                    </div>
                </motion.div>

                {/* Click Ripple */}
                <AnimatePresence>
                    {showRipple && (
                        <motion.div
                            initial={{ scale: 0, opacity: 0.6 }}
                            animate={{ scale: 2.5, opacity: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.4 }}
                            className="absolute w-4 h-4 bg-emerald-400 rounded-full pointer-events-none"
                            style={{ left: ripplePos.x - 8, top: ripplePos.y - 8 }}
                        />
                    )}
                </AnimatePresence>

                {/* Success Overlay */}
                <AnimatePresence>
                    {showSuccess && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center z-30"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: 'spring', damping: 10 }}
                                className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-green-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/50"
                            >
                                <Check className="w-8 h-8 text-white" strokeWidth={3} />
                            </motion.div>
                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="mt-3 text-sm font-medium text-white"
                            >
                                Laporan Terkirim! ✓
                            </motion.p>

                            {/* Sparkles */}
                            {[...Array(8)].map((_, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ scale: 0, x: 0, y: 0 }}
                                    animate={{
                                        scale: [0, 1, 0],
                                        x: Math.cos(i * 45 * Math.PI / 180) * 60,
                                        y: Math.sin(i * 45 * Math.PI / 180) * 60,
                                    }}
                                    transition={{ duration: 0.8, delay: 0.2 + i * 0.05 }}
                                    className="absolute w-2 h-2 bg-yellow-400 rounded-full"
                                    style={{ left: '50%', top: '40%' }}
                                />
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    )
}
