'use client'

import { useEffect, useState, useRef, useCallback } from 'react'

interface Leaf {
    id: number
    x: number
    y: number
    size: number
    rotation: number
    rotationSpeed: number
    speedX: number
    speedY: number
    opacity: number
    color: string
    type: 'leaf' | 'petal' | 'sparkle'
}

interface CursorRipple {
    id: number
    x: number
    y: number
    scale: number
    opacity: number
}

const LEAF_COLORS = [
    '#10b981', '#14b8a6', '#22c55e', '#06b6d4', '#34d399', '#2dd4bf',
]

export default function PageTransition() {
    const [isLoading, setIsLoading] = useState(false)
    const [leaves, setLeaves] = useState<Leaf[]>([])
    const [cursorRipples, setCursorRipples] = useState<CursorRipple[]>([])
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
    const animationRef = useRef<number>()
    const rippleIdRef = useRef(0)
    const timeoutRef = useRef<NodeJS.Timeout>()

    // Generate leaves
    const generateLeaves = useCallback(() => {
        const newLeaves: Leaf[] = []
        for (let i = 0; i < 20; i++) {
            newLeaves.push({
                id: i,
                x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
                y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
                size: Math.random() * 18 + 10,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 4,
                speedX: (Math.random() - 0.5) * 2,
                speedY: Math.random() * 1.5 + 0.5,
                opacity: Math.random() * 0.5 + 0.5,
                color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
                type: Math.random() > 0.7 ? 'sparkle' : Math.random() > 0.4 ? 'petal' : 'leaf'
            })
        }
        setLeaves(newLeaves)
    }, [])

    // Intercept link clicks to show loading
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement
            const link = target.closest('a')

            if (link && link.href && !link.target && !link.download) {
                const url = new URL(link.href, window.location.origin)

                // Only show loading for internal navigation
                if (url.origin === window.location.origin && url.pathname !== window.location.pathname) {
                    setIsLoading(true)
                    generateLeaves()

                    // Auto-hide after max 500ms
                    if (timeoutRef.current) clearTimeout(timeoutRef.current)
                    timeoutRef.current = setTimeout(() => {
                        setIsLoading(false)
                    }, 500)
                }
            }
        }

        // Hide loading when page becomes visible/loaded
        const handleLoad = () => {
            setIsLoading(false)
        }

        document.addEventListener('click', handleClick, true)
        window.addEventListener('load', handleLoad)

        return () => {
            document.removeEventListener('click', handleClick, true)
            window.removeEventListener('load', handleLoad)
            if (timeoutRef.current) clearTimeout(timeoutRef.current)
        }
    }, [generateLeaves])

    // Animate leaves
    useEffect(() => {
        if (!isLoading) {
            if (animationRef.current) cancelAnimationFrame(animationRef.current)
            return
        }

        const animate = () => {
            setLeaves(prev => prev.map(leaf => {
                let newX = leaf.x + leaf.speedX
                let newY = leaf.y + leaf.speedY
                const newRotation = leaf.rotation + leaf.rotationSpeed

                if (newY > window.innerHeight + 50) {
                    newY = -50
                    newX = Math.random() * window.innerWidth
                }
                if (newX < -50) newX = window.innerWidth + 50
                if (newX > window.innerWidth + 50) newX = -50

                return { ...leaf, x: newX, y: newY, rotation: newRotation }
            }))

            setCursorRipples(prev =>
                prev.map(r => ({ ...r, scale: r.scale + 0.1, opacity: r.opacity - 0.04 }))
                    .filter(r => r.opacity > 0)
            )

            animationRef.current = requestAnimationFrame(animate)
        }

        animationRef.current = requestAnimationFrame(animate)
        return () => {
            if (animationRef.current) cancelAnimationFrame(animationRef.current)
        }
    }, [isLoading])

    // Mouse interactions
    useEffect(() => {
        if (!isLoading) return

        const handleMouseMove = (e: MouseEvent) => {
            setMousePos({ x: e.clientX, y: e.clientY })

            if (Math.random() > 0.9) {
                setCursorRipples(prev => [...prev.slice(-5), {
                    id: rippleIdRef.current++,
                    x: e.clientX,
                    y: e.clientY,
                    scale: 0,
                    opacity: 0.5
                }])
            }

            setLeaves(prev => prev.map(leaf => {
                const dx = leaf.x - e.clientX
                const dy = leaf.y - e.clientY
                const dist = Math.sqrt(dx * dx + dy * dy)

                if (dist < 80) {
                    const force = (80 - dist) / 80
                    return {
                        ...leaf,
                        speedX: leaf.speedX + (dx / dist) * force * 0.4,
                        speedY: leaf.speedY + (dy / dist) * force * 0.3
                    }
                }
                return leaf
            }))
        }

        const handleMouseClick = (e: MouseEvent) => {
            const burstLeaves: Leaf[] = []
            for (let i = 0; i < 6; i++) {
                const angle = (i / 6) * Math.PI * 2
                burstLeaves.push({
                    id: Date.now() + i,
                    x: e.clientX,
                    y: e.clientY,
                    size: Math.random() * 12 + 8,
                    rotation: Math.random() * 360,
                    rotationSpeed: (Math.random() - 0.5) * 6,
                    speedX: Math.cos(angle) * (Math.random() * 2 + 1.5),
                    speedY: Math.sin(angle) * (Math.random() * 2 + 1.5),
                    opacity: 1,
                    color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
                    type: 'sparkle'
                })
            }
            setLeaves(prev => [...prev, ...burstLeaves].slice(-40))

            setCursorRipples(prev => [...prev, {
                id: rippleIdRef.current++,
                x: e.clientX,
                y: e.clientY,
                scale: 0,
                opacity: 0.7
            }])
        }

        window.addEventListener('mousemove', handleMouseMove)
        window.addEventListener('click', handleMouseClick)
        return () => {
            window.removeEventListener('mousemove', handleMouseMove)
            window.removeEventListener('click', handleMouseClick)
        }
    }, [isLoading])

    if (!isLoading) return null

    return (
        <div
            className="fixed inset-0 z-[9999] overflow-hidden"
            style={{ cursor: 'none' }}
        >
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50/90 to-cyan-50" />
            <div
                className="absolute inset-0 opacity-50"
                style={{
                    background: `
            radial-gradient(circle at 30% 20%, rgba(16, 185, 129, 0.12) 0%, transparent 35%),
            radial-gradient(circle at 70% 80%, rgba(6, 182, 212, 0.12) 0%, transparent 35%)
          `
                }}
            />

            {/* Leaves */}
            {leaves.map(leaf => (
                <div
                    key={leaf.id}
                    className="absolute pointer-events-none"
                    style={{
                        left: leaf.x,
                        top: leaf.y,
                        transform: `translate(-50%, -50%) rotate(${leaf.rotation}deg)`,
                        opacity: leaf.opacity,
                    }}
                >
                    {leaf.type === 'leaf' ? (
                        <svg width={leaf.size} height={leaf.size} viewBox="0 0 24 24" fill={leaf.color}>
                            <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22L6.66 19.7C7.14 19.87 7.64 20 8 20C19 20 22 3 22 3C21 5 14 5.25 9 6.25C4 7.25 2 11.5 2 13.5C2 15.5 3.75 17.25 3.75 17.25C7 8 17 8 17 8Z" />
                        </svg>
                    ) : leaf.type === 'petal' ? (
                        <svg width={leaf.size * 0.7} height={leaf.size} viewBox="0 0 20 30" fill={leaf.color}>
                            <ellipse cx="10" cy="15" rx="7" ry="13" opacity="0.85" />
                        </svg>
                    ) : (
                        <div
                            className="rounded-full"
                            style={{
                                width: leaf.size * 0.35,
                                height: leaf.size * 0.35,
                                background: `radial-gradient(circle, ${leaf.color} 0%, transparent 70%)`,
                                boxShadow: `0 0 ${leaf.size * 0.6}px ${leaf.color}`
                            }}
                        />
                    )}
                </div>
            ))}

            {/* Cursor ripples */}
            {cursorRipples.map(ripple => (
                <div
                    key={ripple.id}
                    className="absolute pointer-events-none rounded-full border-2 border-emerald-400"
                    style={{
                        left: ripple.x,
                        top: ripple.y,
                        width: 50,
                        height: 50,
                        transform: `translate(-50%, -50%) scale(${ripple.scale})`,
                        opacity: ripple.opacity,
                    }}
                />
            ))}

            {/* Custom cursor */}
            <div
                className="fixed pointer-events-none z-50"
                style={{ left: mousePos.x, top: mousePos.y, transform: 'translate(-50%, -50%)' }}
            >
                <div className="w-4 h-4 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 shadow-lg shadow-emerald-400/50" />
                <div className="absolute inset-0 w-4 h-4 rounded-full bg-emerald-400 animate-ping opacity-20" />
            </div>

            {/* Center content */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex flex-col items-center gap-5">
                    {/* Loader */}
                    <div className="relative">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-400 flex items-center justify-center shadow-xl shadow-emerald-400/25 animate-pulse">
                            <svg className="w-10 h-10 text-white" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22L6.66 19.7C7.14 19.87 7.64 20 8 20C19 20 22 3 22 3C21 5 14 5.25 9 6.25C4 7.25 2 11.5 2 13.5C2 15.5 3.75 17.25 3.75 17.25C7 8 17 8 17 8Z" />
                            </svg>
                        </div>
                        <div className="absolute inset-0 w-20 h-20 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 blur-xl opacity-40 animate-pulse" />

                        {/* Orbiting dot */}
                        <div className="absolute inset-0 w-20 h-20 animate-spin" style={{ animationDuration: '2s' }}>
                            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-emerald-500 shadow-md" />
                        </div>
                    </div>

                    {/* Text */}
                    <div className="text-center">
                        <h2 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                            EcoSentra
                        </h2>
                        <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">
                            Memuat
                            <span className="inline-flex gap-0.5 ml-0.5">
                                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="w-1 h-1 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '100ms' }} />
                                <span className="w-1 h-1 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: '200ms' }} />
                            </span>
                        </p>
                    </div>
                </div>
            </div>

            {/* Hint */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
                <p className="text-xs text-slate-400">Gerakkan cursor untuk interaksi ✨</p>
            </div>
        </div>
    )
}
