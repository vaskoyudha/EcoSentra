'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { SpotlightCard } from '@/components/ui/SpotlightCard'
import { Select } from '@/components/ui/Input'
import { Badge, RiskBadge } from '@/components/ui/Badge'
import { AIProcessAnimation } from '@/components/ui/AIProcessAnimation'
import { AIProcessSteps } from '@/components/ui/AIProcessSteps'
import {
    Lightbulb,
    Loader2,
    AlertTriangle,
    CheckCircle,
    Info,
    TrendingUp,
    Building,
    Users,
    Brain,
    Sparkles
} from 'lucide-react'

interface Recommendation {
    title: string
    description: string
    priority: 'high' | 'medium' | 'low'
    type: 'policy' | 'community' | 'monitoring'
}

interface Insight {
    summary: string
    recommendations: Recommendation[]
    dataSources: string[]
    generatedAt: string
}

interface Region {
    id: number
    name: string
    code: string
}

const priorityColors: Record<string, 'danger' | 'warning' | 'info'> = {
    high: 'danger',
    medium: 'warning',
    low: 'info',
}

const priorityLabels: Record<string, string> = {
    high: 'Prioritas Tinggi',
    medium: 'Prioritas Sedang',
    low: 'Prioritas Rendah',
}

const typeIcons: Record<string, typeof Building> = {
    policy: Building,
    community: Users,
    monitoring: TrendingUp,
}

const typeLabels: Record<string, string> = {
    policy: 'Kebijakan',
    community: 'Komunitas',
    monitoring: 'Monitoring',
}

// Animation variants
const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
}

const staggerContainer = {
    initial: {},
    animate: { transition: { staggerChildren: 0.1 } },
}

export default function InsightPage() {
    const [regions, setRegions] = useState<Region[]>([])
    const [selectedRegion, setSelectedRegion] = useState('')
    const [insight, setInsight] = useState<Insight | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetch('/api/regions')
            .then(res => res.json())
            .then(data => {
                setRegions(data)
                if (data.length > 0) {
                    setSelectedRegion(data[0].id.toString())
                }
            })
            .catch(err => console.error(err))
    }, [])

    useEffect(() => {
        async function fetchInsight() {
            if (!selectedRegion) return

            setLoading(true)
            try {
                const res = await fetch(`/api/insights?regionId=${selectedRegion}`)
                const data = await res.json()
                setInsight(data)
            } catch (error) {
                console.error('Failed to fetch insight:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchInsight()
    }, [selectedRegion])

    const selectedRegionData = regions.find(r => r.id.toString() === selectedRegion)

    return (
        <div
            className="min-h-screen flex flex-col"
            style={{
                backgroundImage: 'url(/images/eco-pattern-bg.png)',
                backgroundRepeat: 'repeat-y',
                backgroundSize: '100vw auto',
                backgroundPosition: 'top center'
            }}
        >
            <Navbar />

            {/* Premium Hero Header Section */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="relative pt-16 pb-20 overflow-hidden"
            >
                {/* Background Image with Overlay - Same as Lapor */}
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: 'url(/images/lapor-header-bg.png)' }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/90 via-teal-800/85 to-emerald-900/90" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

                {/* Decorative blurs */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-purple-400/10 rounded-full blur-3xl" />
                </div>

                {/* Header Content - Grid Layout */}
                <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                    className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8"
                >
                    <div className="grid lg:grid-cols-2 gap-8 items-center">
                        {/* Left: Text Content */}
                        <div>
                            <motion.div variants={fadeInUp} className="flex items-center gap-4">
                                <motion.div
                                    whileHover={{ scale: 1.05, rotate: 5 }}
                                    className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white/25 to-white/5 backdrop-blur-md flex items-center justify-center shadow-2xl border border-white/30"
                                >
                                    <Lightbulb className="w-8 h-8 text-white drop-shadow-lg" />
                                </motion.div>
                                <div>
                                    <motion.h1
                                        variants={fadeInUp}
                                        className="text-3xl sm:text-4xl font-extrabold text-white drop-shadow-lg"
                                    >
                                        Insight AI
                                    </motion.h1>
                                    <motion.p
                                        variants={fadeInUp}
                                        className="text-base text-emerald-100/90 mt-1"
                                    >
                                        Analisis dan rekomendasi berbasis data untuk wilayah Anda
                                    </motion.p>
                                </div>
                            </motion.div>

                            {/* Stats badges */}
                            <motion.div
                                variants={fadeInUp}
                                className="mt-6 flex flex-wrap gap-3"
                            >
                                {[
                                    { icon: Brain, label: 'AI Powered', value: 'GPT-4' },
                                    { icon: Sparkles, label: 'Akurasi', value: '94%' },
                                ].map((stat, i) => (
                                    <motion.div
                                        key={i}
                                        whileHover={{ scale: 1.02, y: -2 }}
                                        className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/20 shadow-lg"
                                    >
                                        <stat.icon className="w-4 h-4 text-purple-300" />
                                        <div>
                                            <p className="text-[10px] text-emerald-200/80">{stat.label}</p>
                                            <p className="text-sm font-bold text-white">{stat.value}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>
                        </div>

                        {/* Right: Animations */}
                        <motion.div
                            variants={fadeInUp}
                            className="hidden lg:flex items-center justify-center h-[420px] gap-4"
                        >
                            {/* AI Process Steps on left */}
                            <div className="hidden xl:block w-32 h-72">
                                <AIProcessSteps />
                            </div>
                            {/* AI Process Animation on right */}
                            <AIProcessAnimation />
                        </motion.div>
                    </div>
                </motion.div>

                {/* Wave decoration */}
                <div className="absolute bottom-0 left-0 right-0 overflow-hidden">
                    <svg viewBox="0 0 1440 60" fill="none" className="w-full" preserveAspectRatio="none">
                        <defs>
                            <pattern id="wavePatternAI" x="0" y="0" width="400" height="400" patternUnits="userSpaceOnUse">
                                <image href="/images/eco-pattern-bg.png" x="0" y="0" width="400" height="400" />
                            </pattern>
                        </defs>
                        <path
                            d="M0 60L60 55C120 50 240 40 360 35C480 30 600 30 720 32.5C840 35 960 40 1080 42.5C1200 45 1320 45 1380 45L1440 45V60H1380C1320 60 1200 60 1080 60C960 60 840 60 720 60C600 60 480 60 360 60C240 60 120 60 60 60H0Z"
                            fill="url(#wavePatternAI)"
                        />
                    </svg>
                </div>
            </motion.div>

            <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                {/* Intro Card - What is Insight AI */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-6"
                >
                    <SpotlightCard gradientFrom="violet" gradientTo="fuchsia" coloredBg={true}>
                        <CardContent className="py-6">
                            <div className="grid md:grid-cols-2 gap-6 items-center">
                                {/* Left: Content */}
                                <div>
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                                            <Brain className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-slate-900">Apa itu Insight AI?</h2>
                                            <p className="text-sm text-slate-500">Powered by Gemini AI</p>
                                        </div>
                                    </div>
                                    <p className="text-slate-700 mb-4">
                                        Insight AI adalah fitur analisis cerdas yang menggunakan kecerdasan buatan untuk
                                        menganalisis data lingkungan dan memberikan rekomendasi yang actionable untuk
                                        meningkatkan kualitas lingkungan di wilayah Anda.
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        <span className="px-3 py-1 bg-violet-100 text-violet-700 rounded-full text-xs font-medium">
                                            📊 Analisis Data
                                        </span>
                                        <span className="px-3 py-1 bg-fuchsia-100 text-fuchsia-700 rounded-full text-xs font-medium">
                                            🎯 Rekomendasi Aksi
                                        </span>
                                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                                            🔮 Prediksi Tren
                                        </span>
                                    </div>
                                </div>
                                {/* Right: Image Illustration */}
                                <div className="relative h-full min-h-[200px] rounded-xl overflow-hidden shadow-lg border border-white/50 group">
                                    <div
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{ backgroundImage: 'url(/images/insight-ai-dashboard.png)' }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                                    <div className="absolute bottom-4 left-4 right-4">
                                        <div className="flex items-center gap-2 text-white/90 mb-1">
                                            <Sparkles className="w-4 h-4 text-fuchsia-300" />
                                            <span className="text-xs font-medium uppercase tracking-wider text-fuchsia-100">AI Analytics</span>
                                        </div>
                                        <p className="text-white text-sm font-medium">Visualisasi data cerdas & prediktif</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </SpotlightCard>
                </motion.div>

                {/* Region Selector */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-8"
                >
                    <SpotlightCard gradientFrom="teal" gradientTo="emerald" coloredBg={true}>
                        <CardHeader className="border-b border-teal-200/50">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-teal-500/30">
                                    <TrendingUp className="w-5 h-5 text-white" />
                                </div>
                                <h2 className="text-xl font-bold text-slate-900">Pilih Wilayah</h2>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <Select
                                label="Wilayah"
                                value={selectedRegion}
                                onChange={(e) => setSelectedRegion(e.target.value)}
                                options={regions.map(r => ({ value: r.id.toString(), label: r.name }))}
                                className="max-w-xs"
                            />
                        </CardContent>
                    </SpotlightCard>
                </motion.div>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                        >
                            <Loader2 className="w-8 h-8 text-emerald-600" />
                        </motion.div>
                    </div>
                ) : insight ? (
                    <motion.div
                        variants={staggerContainer}
                        initial="initial"
                        animate="animate"
                    >
                        {/* Summary Card */}
                        <motion.div variants={fadeInUp}>
                            <SpotlightCard gradientFrom="purple" gradientTo="indigo" coloredBg={true}>
                                <CardHeader className="border-b border-purple-200/50">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
                                                <Lightbulb className="w-5 h-5 text-white" />
                                            </div>
                                            <h2 className="text-xl font-bold text-slate-900">
                                                Ringkasan {selectedRegionData?.name}
                                            </h2>
                                        </div>
                                        <Badge variant="info">
                                            <Brain className="w-3 h-3 mr-1" />
                                            AI Generated
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="prose prose-slate max-w-none">
                                        <p
                                            className="text-slate-700 leading-relaxed"
                                            dangerouslySetInnerHTML={{
                                                __html: insight.summary.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                            }}
                                        />
                                    </div>
                                </CardContent>
                            </SpotlightCard>
                        </motion.div>

                        {/* Recommendations */}
                        <motion.div variants={fadeInUp} className="mt-6">
                            <SpotlightCard gradientFrom="emerald" gradientTo="teal" coloredBg={true}>
                                <CardHeader className="border-b border-emerald-200/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                                            <AlertTriangle className="w-5 h-5 text-white" />
                                        </div>
                                        <h2 className="text-xl font-bold text-slate-900">Rekomendasi Tindakan</h2>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-6 space-y-4">
                                    {insight.recommendations.length === 0 ? (
                                        <div className="text-center py-8 text-slate-500">
                                            <CheckCircle className="w-12 h-12 mx-auto text-emerald-500 mb-3" />
                                            <p>Tidak ada rekomendasi khusus saat ini</p>
                                        </div>
                                    ) : (
                                        insight.recommendations.map((rec, index) => {
                                            const TypeIcon = typeIcons[rec.type] || Info
                                            return (
                                                <motion.div
                                                    key={index}
                                                    initial={{ opacity: 0, x: -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: index * 0.1 }}
                                                    className="p-4 bg-slate-50 rounded-xl border border-slate-200 hover:shadow-md transition-shadow"
                                                >
                                                    <div className="flex items-start gap-4">
                                                        <div className={`
                                                            w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
                                                            ${rec.priority === 'high' ? 'bg-red-100' :
                                                                rec.priority === 'medium' ? 'bg-amber-100' : 'bg-blue-100'}
                                                        `}>
                                                            <AlertTriangle className={`
                                                                w-5 h-5
                                                                ${rec.priority === 'high' ? 'text-red-600' :
                                                                    rec.priority === 'medium' ? 'text-amber-600' : 'text-blue-600'}
                                                            `} />
                                                        </div>
                                                        <div className="flex-1">
                                                            <h3 className="font-semibold text-slate-900">{rec.title}</h3>
                                                            <p className="text-slate-600 text-sm mb-3">{rec.description}</p>
                                                            <div className="flex items-center gap-2">
                                                                <Badge variant={priorityColors[rec.priority]} size="sm">
                                                                    {priorityLabels[rec.priority]}
                                                                </Badge>
                                                                <Badge variant="default" size="sm">
                                                                    <TypeIcon className="w-3 h-3 mr-1" />
                                                                    {typeLabels[rec.type]}
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )
                                        })
                                    )}
                                </CardContent>
                            </SpotlightCard>
                        </motion.div>

                        {/* Data Sources */}
                        <motion.div variants={fadeInUp} className="mt-6">
                            <SpotlightCard gradientFrom="blue" gradientTo="cyan" coloredBg={true}>
                                <CardHeader className="border-b border-blue-200/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
                                            <Info className="w-5 h-5 text-white" />
                                        </div>
                                        <h2 className="text-xl font-bold text-slate-900">Sumber Data</h2>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="flex flex-wrap gap-2">
                                        {insight.dataSources.map((source, index) => (
                                            <Badge key={index} variant="default">
                                                {source}
                                            </Badge>
                                        ))}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-4">
                                        Insight dihasilkan pada {new Date(insight.generatedAt).toLocaleString('id-ID')}
                                    </p>
                                </CardContent>
                            </SpotlightCard>
                        </motion.div>
                    </motion.div>
                ) : (
                    <Card className="bg-white/90 backdrop-blur-sm">
                        <CardContent className="py-12 text-center text-slate-500">
                            Pilih wilayah untuk melihat insight
                        </CardContent>
                    </Card>
                )}

                {/* Explainability Note */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mt-6"
                >
                    <SpotlightCard gradientFrom="indigo" gradientTo="purple" coloredBg={true}>
                        <CardContent className="py-4">
                            <div className="flex gap-3">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 flex-shrink-0">
                                    <Info className="w-5 h-5 text-white" />
                                </div>
                                <div className="text-sm text-slate-700">
                                    <p className="font-bold text-slate-900 mb-1">Tentang Insight AI</p>
                                    <p>
                                        Analisis ini dihasilkan berdasarkan data kualitas udara (PM2.5, PM10, AQI),
                                        data pengelolaan sampah, dan laporan warga terverifikasi.
                                        Rekomendasi bersifat sugestif dan perlu pertimbangan kondisi lapangan.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </SpotlightCard>
                </motion.div>
            </main>

            <Footer />
        </div>
    )
}
