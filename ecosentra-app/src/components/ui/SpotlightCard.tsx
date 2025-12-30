'use client'

import { motion } from 'framer-motion'
import { ReactNode, useState, MouseEvent } from 'react'

interface SpotlightCardProps {
    children: ReactNode
    className?: string
    gradientFrom?: string
    gradientTo?: string
    coloredBg?: boolean
}

export function SpotlightCard({
    children,
    className = '',
    gradientFrom = 'emerald',
    gradientTo = 'teal',
    coloredBg = false,
}: SpotlightCardProps) {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
    const [isHovering, setIsHovering] = useState(false)
    const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([])

    const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect()
        setMousePosition({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        })
    }

    const handleClick = (e: MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        const id = Date.now()

        setRipples([...ripples, { x, y, id }])
        setTimeout(() => {
            setRipples((prev) => prev.filter((ripple) => ripple.id !== id))
        }, 600)
    }

    // Dynamic gradient classes based on props
    const gradientBorder = `from-${gradientFrom}-400 via-${gradientTo}-400 to-${gradientFrom}-500`
    const gradientBorderHover = `group-hover:from-${gradientFrom}-300 group-hover:via-${gradientTo}-300 group-hover:to-${gradientFrom}-400`

    // Pastel blue gradient background
    const bgGradient = coloredBg
        ? `bg-gradient-to-br from-blue-100 via-sky-50 to-indigo-100`
        : 'bg-blue-50'

    return (
        <motion.div
            className={`relative group cursor-pointer ${className}`}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onClick={handleClick}
            whileHover={{ scale: 1.02, y: -6 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
        >
            {/* Gradient border wrapper - thicker and more vibrant */}
            <div className={`relative rounded-2xl p-[3px] bg-gradient-to-br ${gradientBorder} ${gradientBorderHover} transition-all duration-500 shadow-xl shadow-${gradientFrom}-500/30 group-hover:shadow-2xl group-hover:shadow-${gradientFrom}-500/50`}>
                {/* Spotlight effect on hover */}
                {isHovering && (
                    <motion.div
                        className="absolute rounded-2xl pointer-events-none z-10"
                        style={{
                            background: `radial-gradient(circle 250px at ${mousePosition.x}px ${mousePosition.y}px, rgba(16, 185, 129, 0.2), transparent 70%)`,
                            inset: 0,
                        }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    />
                )}

                {/* Main content container - solid dark background */}
                <div className={`relative ${bgGradient} rounded-2xl overflow-hidden`}>
                    {/* Ripple effects on click */}
                    {ripples.map((ripple) => (
                        <motion.span
                            key={ripple.id}
                            className={`absolute rounded-full bg-${gradientFrom}-400/30 pointer-events-none`}
                            style={{
                                left: ripple.x,
                                top: ripple.y,
                                width: 20,
                                height: 20,
                                marginLeft: -10,
                                marginTop: -10,
                            }}
                            initial={{ scale: 0, opacity: 1 }}
                            animate={{ scale: 20, opacity: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.6 }}
                        />
                    ))}

                    {/* Glow orbs on hover */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                        <motion.div
                            className={`absolute -top-24 -right-24 w-48 h-48 bg-${gradientFrom}-400/30 rounded-full blur-3xl`}
                            animate={isHovering ? { scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] } : {}}
                            transition={{ duration: 3, repeat: Infinity }}
                        />
                        <motion.div
                            className={`absolute -bottom-24 -left-24 w-48 h-48 bg-${gradientTo}-400/30 rounded-full blur-3xl`}
                            animate={isHovering ? { scale: [1, 1.3, 1], opacity: [0.3, 0.5, 0.3] } : {}}
                            transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                        />
                    </div>

                    {/* Content */}
                    <div className="relative z-10">{children}</div>
                </div>
            </div>

            {/* Enhanced shadow glow on hover */}
            <div className={`absolute inset-0 -z-10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl bg-gradient-to-br from-${gradientFrom}-400/60 via-${gradientTo}-400/60 to-${gradientFrom}-500/60`} />
        </motion.div>
    )
}
