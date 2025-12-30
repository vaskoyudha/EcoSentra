'use client'

import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { MapPin, Camera, FileText, Send, CheckCircle2, ChevronDown } from 'lucide-react'

interface StepConfig {
    id: number
    icon: typeof MapPin
    label: string
    color: string
    bgColor: string
}

const steps: StepConfig[] = [
    { id: 1, icon: MapPin, label: 'Lokasi', color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
    { id: 2, icon: Camera, label: 'Foto', color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
    { id: 3, icon: FileText, label: 'Detail', color: 'text-amber-400', bgColor: 'bg-amber-500/20' },
    { id: 4, icon: Send, label: 'Kirim', color: 'text-indigo-400', bgColor: 'bg-indigo-500/20' },
    { id: 5, icon: CheckCircle2, label: 'Selesai', color: 'text-green-400', bgColor: 'bg-green-500/20' },
]

export function ReportProcessAnimation() {
    const [activeStep, setActiveStep] = useState(1)

    useEffect(() => {
        const interval = setInterval(() => {
            setActiveStep((prev) => (prev >= 5 ? 1 : prev + 1))
        }, 2000)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className="relative w-full h-full flex flex-col items-center justify-center">
            {/* Compact vertical steps */}
            <div className="flex flex-col items-center gap-1">
                {steps.map((step, index) => {
                    const Icon = step.icon
                    const isActive = activeStep === step.id
                    const isPast = activeStep > step.id

                    return (
                        <div key={step.id} className="flex flex-col items-center">
                            {/* Step card */}
                            <motion.div
                                animate={{
                                    scale: isActive ? 1.1 : 1,
                                    y: isActive ? -4 : 0,
                                }}
                                transition={{ duration: 0.3 }}
                                className={`
                                    flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg
                                    ${step.bgColor} border border-white/20
                                    ${isActive ? 'shadow-lg shadow-white/20' : ''}
                                    transition-all duration-300
                                `}
                            >
                                <div className={`w-5 h-5 rounded flex items-center justify-center ${step.bgColor}`}>
                                    <Icon className={`w-3 h-3 ${step.color}`} strokeWidth={2} />
                                </div>
                                <span className="text-[10px] font-medium text-white/90 whitespace-nowrap">
                                    {step.label}
                                </span>
                                {/* Step number */}
                                <div className={`w-4 h-4 rounded-full text-[8px] flex items-center justify-center
                                    ${isActive ? 'bg-white/30 text-white' : isPast ? 'bg-green-500/50 text-white' : 'bg-white/10 text-white/50'}
                                `}>
                                    {isPast ? '✓' : step.id}
                                </div>
                            </motion.div>

                            {/* Connector line (except last) */}
                            {index < steps.length - 1 && (
                                <motion.div
                                    animate={{
                                        opacity: isPast ? 1 : 0.3,
                                        backgroundColor: isPast ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.2)'
                                    }}
                                    className="w-0.5 h-2 bg-white/20 rounded-full my-0.5"
                                />
                            )}
                        </div>
                    )
                })}
            </div>

            {/* Progress dots at bottom */}
            <div className="absolute bottom-1 flex gap-1">
                {steps.map((step) => (
                    <motion.div
                        key={step.id}
                        animate={{
                            scale: activeStep === step.id ? 1.3 : 1,
                            backgroundColor: activeStep === step.id ? '#fff' : activeStep > step.id ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.2)'
                        }}
                        className="w-1.5 h-1.5 rounded-full"
                    />
                ))}
            </div>
        </div>
    )
}
