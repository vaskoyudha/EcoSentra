'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Leaf, Wind, Users, TreeDeciduous, Sparkles } from 'lucide-react'

// Impact calculation formulas (simplified for demo)
// 1 tree absorbs ~22kg CO2/year and produces O2 for ~2 people
const calculateImpact = (trees: number) => ({
    co2Absorbed: Math.round(trees * 22),
    oxygenFor: Math.round(trees * 2),
    airPurified: Math.round(trees * 100), // m3 of air per day
})

// Animated number component
function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
    const [displayValue, setDisplayValue] = useState(0)

    useEffect(() => {
        const duration = 500 // ms
        const startValue = displayValue
        const startTime = Date.now()

        const animate = () => {
            const elapsed = Date.now() - startTime
            const progress = Math.min(elapsed / duration, 1)

            // Easing function
            const eased = 1 - Math.pow(1 - progress, 3)
            const current = Math.round(startValue + (value - startValue) * eased)

            setDisplayValue(current)

            if (progress < 1) {
                requestAnimationFrame(animate)
            }
        }

        requestAnimationFrame(animate)
    }, [value])

    return (
        <span className="tabular-nums">
            {displayValue.toLocaleString('id-ID')}{suffix}
        </span>
    )
}

export default function ImpactCalculator() {
    const [treeCount, setTreeCount] = useState(10)
    const impact = calculateImpact(treeCount)

    const impactCards = [
        {
            icon: Wind,
            label: 'CO₂ Diserap',
            value: impact.co2Absorbed,
            suffix: ' kg',
            subtext: 'per tahun',
            gradient: 'from-emerald-500 to-green-600',
        },
        {
            icon: Users,
            label: 'Oksigen untuk',
            value: impact.oxygenFor,
            suffix: '',
            subtext: 'orang/hari',
            gradient: 'from-cyan-500 to-blue-600',
        },
        {
            icon: Sparkles,
            label: 'Udara Dibersihkan',
            value: impact.airPurified,
            suffix: ' m³',
            subtext: 'per hari',
            gradient: 'from-teal-500 to-emerald-600',
        },
    ]

    return (
        <div className="relative bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl p-8 border border-emerald-100 shadow-lg overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-emerald-200/30 to-transparent rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-teal-200/30 to-transparent rounded-full blur-2xl" />

            <div className="relative z-10">
                {/* Header */}
                <div className="text-center mb-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 rounded-full mb-4"
                    >
                        <TreeDeciduous className="w-5 h-5 text-emerald-600" />
                        <span className="text-sm font-medium text-emerald-700">Kalkulator Dampak</span>
                    </motion.div>
                    <h3 className="text-2xl lg:text-3xl font-bold text-slate-900 mb-2">
                        Lihat Dampak Aksimu
                    </h3>
                    <p className="text-slate-600">
                        Geser slider untuk melihat dampak jika kamu menanam pohon
                    </p>
                </div>

                {/* Slider Section */}
                <div className="mb-10">
                    <div className="flex items-center justify-center gap-4 mb-4">
                        <span className="text-slate-600">Jika saya menanam</span>
                        <motion.div
                            className="bg-white px-6 py-3 rounded-xl shadow-md border border-emerald-200"
                            whileHover={{ scale: 1.05 }}
                        >
                            <span className="text-3xl font-bold text-emerald-600">
                                <AnimatedNumber value={treeCount} />
                            </span>
                            <span className="text-lg text-slate-600 ml-2">pohon</span>
                        </motion.div>
                    </div>

                    {/* Custom Slider */}
                    <div className="relative max-w-md mx-auto">
                        {/* Slider track */}
                        <div className="relative h-3 bg-slate-200 rounded-full overflow-hidden">
                            <motion.div
                                className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full"
                                style={{ width: `${(treeCount / 100) * 100}%` }}
                                layout
                            />
                        </div>

                        {/* Actual slider input */}
                        <input
                            type="range"
                            min="1"
                            max="100"
                            value={treeCount}
                            onChange={(e) => setTreeCount(parseInt(e.target.value))}
                            className="absolute inset-0 w-full h-3 opacity-0 cursor-pointer"
                        />

                        {/* Slider thumb (visual) */}
                        <motion.div
                            className="absolute top-1/2 -translate-y-1/2 w-6 h-6 bg-white border-4 border-emerald-500 rounded-full shadow-lg cursor-pointer pointer-events-none"
                            style={{ left: `calc(${(treeCount / 100) * 100}% - 12px)` }}
                            whileHover={{ scale: 1.2 }}
                            layout
                        />

                        {/* Labels */}
                        <div className="flex justify-between mt-2 text-xs text-slate-500">
                            <span>1 pohon</span>
                            <span>50 pohon</span>
                            <span>100 pohon</span>
                        </div>
                    </div>
                </div>

                {/* Tree visualization */}
                <div className="flex justify-center gap-1 mb-8 h-16 items-end">
                    {Array.from({ length: Math.min(treeCount, 20) }).map((_, i) => (
                        <motion.div
                            key={i}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ delay: i * 0.03, type: 'spring', stiffness: 300 }}
                        >
                            <Leaf
                                className="text-emerald-500"
                                style={{
                                    width: `${16 + Math.sin(i) * 4}px`,
                                    height: `${16 + Math.sin(i) * 4}px`,
                                    opacity: 0.7 + (i % 3) * 0.1
                                }}
                            />
                        </motion.div>
                    ))}
                    {treeCount > 20 && (
                        <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-emerald-600 font-medium ml-2 self-center"
                        >
                            +{treeCount - 20} lagi
                        </motion.span>
                    )}
                </div>

                {/* Impact Cards */}
                <motion.div
                    className="grid md:grid-cols-3 gap-4"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                >
                    {impactCards.map((card, index) => {
                        const Icon = card.icon
                        return (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ y: -5, scale: 1.02 }}
                                className="bg-white rounded-2xl p-5 shadow-md border border-slate-100 text-center group"
                            >
                                <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                                    <Icon className="w-6 h-6 text-white" />
                                </div>
                                <div className="text-sm text-slate-500 mb-1">{card.label}</div>
                                <div className="text-2xl font-bold text-slate-900">
                                    <AnimatedNumber value={card.value} suffix={card.suffix} />
                                </div>
                                <div className="text-xs text-slate-400 mt-1">{card.subtext}</div>
                            </motion.div>
                        )
                    })}
                </motion.div>

                {/* CTA */}
                <motion.div
                    className="text-center mt-8"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                >
                    <p className="text-sm text-slate-500 mb-3">
                        Mulai berkontribusi nyata untuk lingkungan!
                    </p>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl shadow-lg hover:shadow-emerald-500/30 transition-all"
                    >
                        Ikut Aksi Hijau
                    </motion.button>
                </motion.div>
            </div>
        </div>
    )
}
