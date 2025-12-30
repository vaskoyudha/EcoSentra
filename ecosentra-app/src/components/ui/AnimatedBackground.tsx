'use client'

import { motion } from 'framer-motion'

interface AnimatedBackgroundProps {
    variant?: 'particles' | 'leaves' | 'bubbles'
    count?: number
    className?: string
}

export function AnimatedBackground({
    variant = 'particles',
    count = 12,
    className = ''
}: AnimatedBackgroundProps) {
    const elements = Array.from({ length: count }, (_, i) => i)

    const getElementStyle = (index: number) => {
        const baseDelay = index * 0.5
        const size = variant === 'bubbles' ? Math.random() * 20 + 10 : Math.random() * 30 + 15

        return {
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: size,
            height: size,
            opacity: variant === 'bubbles' ? 0.3 : 0.15,
            animationDelay: `${baseDelay}s`,
        }
    }

    const floatVariants = {
        initial: { y: 0, x: 0, scale: 1, rotate: 0 },
        animate: (i: number) => ({
            y: [0, -30 - Math.random() * 50, 0],
            x: [0, (Math.random() - 0.5) * 40, 0],
            scale: [1, 1.1, 1],
            rotate: variant === 'leaves' ? [0, 10 + Math.random() * 20, 0] : 0,
            transition: {
                duration: 6 + Math.random() * 4,
                repeat: Infinity,
                delay: i * 0.3,
                ease: 'easeInOut',
            },
        }),
    }

    const getElementClasses = () => {
        switch (variant) {
            case 'leaves':
                return 'bg-emerald-300/20 rounded-[40%_60%_60%_40%/60%_30%_70%_40%]'
            case 'bubbles':
                return 'bg-white/30 rounded-full border border-white/20'
            default:
                return 'bg-white/10 rounded-full'
        }
    }

    return (
        <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
            {elements.map((_, i) => (
                <motion.div
                    key={i}
                    className={`absolute ${getElementClasses()}`}
                    style={getElementStyle(i)}
                    variants={floatVariants}
                    initial="initial"
                    animate="animate"
                    custom={i}
                />
            ))}

            {/* Large blurred background orbs for depth */}
            <motion.div
                className="absolute -top-20 -right-20 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl"
                animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0.1, 0.15, 0.1],
                }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
                className="absolute -bottom-20 -left-20 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl"
                animate={{
                    scale: [1, 1.15, 1],
                    opacity: [0.08, 0.12, 0.08],
                }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            />
        </div>
    )
}
