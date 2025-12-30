'use client'

import { motion } from 'framer-motion'
import { CheckCircle } from 'lucide-react'

interface SuccessAnimationProps {
    size?: 'sm' | 'md' | 'lg'
    className?: string
}

export function SuccessAnimation({ size = 'md', className = '' }: SuccessAnimationProps) {
    const sizeClasses = {
        sm: 'w-12 h-12',
        md: 'w-20 h-20',
        lg: 'w-28 h-28',
    }

    const iconSize = {
        sm: 24,
        md: 40,
        lg: 56,
    }

    return (
        <div className={`relative flex items-center justify-center ${className}`}>
            {/* Ripple effects */}
            {[0, 1, 2].map((i) => (
                <motion.div
                    key={i}
                    className={`absolute ${sizeClasses[size]} rounded-full border-2 border-emerald-400`}
                    initial={{ scale: 0.8, opacity: 0.8 }}
                    animate={{
                        scale: [1, 1.8, 2.2],
                        opacity: [0.6, 0.2, 0],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: i * 0.6,
                        ease: 'easeOut',
                    }}
                />
            ))}

            {/* Main circle with gradient */}
            <motion.div
                className={`relative ${sizeClasses[size]} rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg shadow-emerald-500/30 flex items-center justify-center`}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                    type: 'spring',
                    stiffness: 200,
                    damping: 15,
                    delay: 0.2,
                }}
            >
                {/* Inner glow */}
                <motion.div
                    className="absolute inset-1 rounded-full bg-gradient-to-br from-white/30 to-transparent"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                />

                {/* Checkmark icon */}
                <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                        type: 'spring',
                        stiffness: 300,
                        damping: 20,
                        delay: 0.4,
                    }}
                >
                    <CheckCircle
                        className="text-white drop-shadow-md"
                        size={iconSize[size]}
                        strokeWidth={2.5}
                    />
                </motion.div>
            </motion.div>

            {/* Sparkle effects */}
            {[...Array(6)].map((_, i) => (
                <motion.div
                    key={`sparkle-${i}`}
                    className="absolute w-2 h-2 bg-yellow-300 rounded-full"
                    style={{
                        top: `${20 + Math.random() * 60}%`,
                        left: `${20 + Math.random() * 60}%`,
                    }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{
                        scale: [0, 1, 0],
                        opacity: [0, 1, 0],
                    }}
                    transition={{
                        duration: 0.8,
                        delay: 0.6 + i * 0.15,
                        ease: 'easeOut',
                    }}
                />
            ))}
        </div>
    )
}
