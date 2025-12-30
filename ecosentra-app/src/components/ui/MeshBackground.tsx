'use client'

import { motion } from 'framer-motion'

interface MeshBackgroundProps {
    className?: string
}

export function MeshBackground({ className = '' }: MeshBackgroundProps) {
    // Define colorful orbs with different colors and positions
    const orbs = [
        {
            color: 'bg-emerald-400/40',
            size: 'w-[500px] h-[500px]',
            position: 'top-[10%] left-[5%]',
            delay: 0,
        },
        {
            color: 'bg-teal-500/35',
            size: 'w-[600px] h-[600px]',
            position: 'top-[50%] right-[5%]',
            delay: 2,
        },
        {
            color: 'bg-cyan-400/30',
            size: 'w-[450px] h-[450px]',
            position: 'bottom-[10%] left-[15%]',
            delay: 4,
        },
        {
            color: 'bg-indigo-500/25',
            size: 'w-[550px] h-[550px]',
            position: 'top-[30%] left-[40%]',
            delay: 1,
        },
        {
            color: 'bg-blue-400/30',
            size: 'w-[500px] h-[500px]',
            position: 'bottom-[20%] right-[25%]',
            delay: 3,
        },
        {
            color: 'bg-emerald-300/35',
            size: 'w-[400px] h-[400px]',
            position: 'top-[70%] right-[40%]',
            delay: 5,
        },
    ]

    return (
        <div className={`fixed inset-0 -z-10 overflow-hidden ${className}`}>
            {/* Base gradient background */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-emerald-50/50 to-cyan-50/50" />

            {/* Animated mesh orbs */}
            {orbs.map((orb, i) => (
                <motion.div
                    key={i}
                    className={`absolute ${orb.size} ${orb.color} ${orb.position} rounded-full blur-[120px]`}
                    animate={{
                        x: [0, 50, -30, 0],
                        y: [0, -40, 60, 0],
                        scale: [1, 1.1, 0.95, 1],
                    }}
                    transition={{
                        duration: 20 + i * 2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: orb.delay,
                    }}
                />
            ))}

            {/* Overlay texture for depth */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
        </div>
    )
}
