'use client'

import { motion } from 'framer-motion'
import { Leaf, Droplets, Trees, Wind } from 'lucide-react'

export function FloatingEcoIllustration() {
    return (
        <div className="relative w-full h-full flex items-center justify-center">
            {/* Central animated tree */}
            <motion.div
                animate={{
                    y: [0, -10, 0],
                    rotate: [-2, 2, -2]
                }}
                transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                className="absolute"
            >
                <Trees className="w-32 h-32 text-emerald-300/40" strokeWidth={1.5} />
            </motion.div>

            {/* Floating leaves */}
            {[...Array(6)].map((_, i) => (
                <motion.div
                    key={`leaf-${i}`}
                    className="absolute"
                    initial={{
                        x: Math.random() * 200 - 100,
                        y: Math.random() * 200 - 100,
                        rotate: Math.random() * 360
                    }}
                    animate={{
                        y: [0, -20, 0],
                        x: [0, Math.random() * 20 - 10, 0],
                        rotate: [0, 360]
                    }}
                    transition={{
                        duration: 3 + Math.random() * 2,
                        delay: i * 0.3,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                >
                    <Leaf
                        className="text-teal-300/30"
                        size={24 + Math.random() * 16}
                        strokeWidth={1.5}
                    />
                </motion.div>
            ))}

            {/* Floating water droplets */}
            {[...Array(4)].map((_, i) => (
                <motion.div
                    key={`drop-${i}`}
                    className="absolute"
                    initial={{
                        x: Math.random() * 180 - 90,
                        y: -50 - Math.random() * 50
                    }}
                    animate={{
                        y: [0, 180],
                        opacity: [0.6, 0.8, 0]
                    }}
                    transition={{
                        duration: 2.5 + Math.random(),
                        delay: i * 0.6,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                >
                    <Droplets
                        className="text-blue-300/40"
                        size={20}
                        strokeWidth={1.5}
                    />
                </motion.div>
            ))}

            {/* Wind effect lines */}
            {[...Array(3)].map((_, i) => (
                <motion.div
                    key={`wind-${i}`}
                    className="absolute"
                    initial={{
                        x: -150,
                        y: -80 + i * 60
                    }}
                    animate={{
                        x: [0, 200],
                        opacity: [0, 0.5, 0]
                    }}
                    transition={{
                        duration: 3,
                        delay: i * 1,
                        repeat: Infinity,
                        ease: "easeOut"
                    }}
                >
                    <Wind
                        className="text-cyan-300/20"
                        size={32}
                        strokeWidth={1}
                    />
                </motion.div>
            ))}

            {/* Pulsing circle background */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.1, 0.2, 0.1]
                }}
                transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                className="absolute w-48 h-48 rounded-full bg-gradient-to-br from-emerald-400/10 to-teal-400/10 blur-2xl"
            />
        </div>
    )
}
