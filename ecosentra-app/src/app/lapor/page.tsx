'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { AnimatedBackground } from '@/components/ui/AnimatedBackground'
import { SuccessAnimation } from '@/components/ui/SuccessAnimation'
import { SpotlightCard } from '@/components/ui/SpotlightCard'
import { MiniWindowAnimation } from '@/components/ui/MiniWindowAnimation'
import { ReportProcessAnimation } from '@/components/ui/ReportProcessAnimation'
import {
    Send,
    MapPin,
    Loader2,
    AlertCircle,
    Camera,
    FileText,
    MapPinned,
    MessageSquare,
    Users
} from 'lucide-react'
import { ImageUpload } from '@/components/ui/ImageUpload'

const MapContainer = dynamic(
    () => import('react-leaflet').then(mod => mod.MapContainer),
    { ssr: false }
)
const TileLayer = dynamic(
    () => import('react-leaflet').then(mod => mod.TileLayer),
    { ssr: false }
)
const Marker = dynamic(
    () => import('react-leaflet').then(mod => mod.Marker),
    { ssr: false }
)

interface Region {
    id: number
    code: string
    name: string
    latitude: number
    longitude: number
}

const MapWithClick = dynamic(
    () => import('react-leaflet').then(mod => {
        const { useMapEvents } = mod
        return function MapClickComponent({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
            useMapEvents({
                click(e) {
                    onLocationSelect(e.latlng.lat, e.latlng.lng)
                },
            })
            return null
        }
    }),
    { ssr: false }
)

// Animation variants
const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
}

const staggerContainer = {
    animate: {
        transition: {
            staggerChildren: 0.1,
        },
    },
}

export default function LaporPage() {
    const router = useRouter()
    const [regions, setRegions] = useState<Region[]>([])
    const [isMounted, setIsMounted] = useState(false)
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState('')

    // Form state
    const [regionId, setRegionId] = useState('')
    const [category, setCategory] = useState('')
    const [description, setDescription] = useState('')
    const [position, setPosition] = useState<[number, number] | null>(null)
    const [photoUrl, setPhotoUrl] = useState('')
    const [reportId, setReportId] = useState<number | null>(null)

    useEffect(() => {
        setIsMounted(true)
        fetch('/api/regions')
            .then(res => res.json())
            .then(data => setRegions(data))
            .catch(err => console.error(err))
    }, [])

    const handleLocationSelect = useCallback((lat: number, lng: number) => {
        setPosition([lat, lng])
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        if (!regionId || !category || !description || !position) {
            setError('Mohon lengkapi semua field yang wajib diisi')
            return
        }

        setLoading(true)

        try {
            const res = await fetch('/api/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    regionId: parseInt(regionId),
                    category,
                    description,
                    latitude: position[0],
                    longitude: position[1],
                    photoUrl: photoUrl || null,
                }),
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || 'Gagal mengirim laporan')
            }

            setReportId(data.id)
            setSuccess(true)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
        } finally {
            setLoading(false)
        }
    }

    const handleRegionChange = (id: string) => {
        setRegionId(id)
        const region = regions.find(r => r.id.toString() === id)
        if (region) {
            setPosition([region.latitude, region.longitude])
        }
    }

    // Success State - Premium Design
    if (success) {
        return (
            <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900">
                <Navbar />
                <main className="flex-1 flex items-center justify-center p-4 relative overflow-hidden">
                    <AnimatedBackground variant="bubbles" count={15} />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        className="relative z-10"
                    >
                        <Card className="max-w-md w-full text-center bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl">
                            <CardContent className="py-12 px-8">
                                <SuccessAnimation size="lg" className="mx-auto mb-8" />
                                <motion.h2
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                    className="text-3xl font-bold text-white mb-3"
                                >
                                    Laporan Terkirim!
                                </motion.h2>
                                {reportId && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.6 }}
                                        className="bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-4 mb-6 border border-white/10"
                                    >
                                        <p className="text-sm text-emerald-200">ID Laporan Anda:</p>
                                        <p className="text-4xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-teal-300">
                                            #{reportId}
                                        </p>
                                    </motion.div>
                                )}
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.7 }}
                                    className="text-slate-300 mb-8"
                                >
                                    Simpan ID di atas untuk melacak status laporan Anda.
                                    Tim kami akan memverifikasi dalam 1-2 hari kerja.
                                </motion.p>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.8 }}
                                    className="flex flex-col gap-3"
                                >
                                    <Button
                                        variant="outline"
                                        onClick={() => router.push(`/lapor/status?id=${reportId}`)}
                                        className="border-white/30 text-white hover:bg-white/10"
                                    >
                                        Cek Status Laporan
                                    </Button>
                                    <div className="flex gap-3 justify-center">
                                        <Button
                                            onClick={() => {
                                                setSuccess(false)
                                                setCategory('')
                                                setDescription('')
                                                setPosition(null)
                                                setRegionId('')
                                                setPhotoUrl('')
                                                setReportId(null)
                                            }}
                                            className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
                                        >
                                            Buat Laporan Baru
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => router.push('/peta')}
                                            className="border-white/30 text-white hover:bg-white/10"
                                        >
                                            Lihat Peta
                                        </Button>
                                    </div>
                                </motion.div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </main>
                <Footer />
            </div>
        )
    }

    return (
        <div
            className="min-h-screen flex flex-col relative bg-white"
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
                {/* Background Image with Overlay */}
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: 'url(/images/lapor-header-bg.png)' }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/90 via-teal-800/85 to-emerald-900/90" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

                {/* Animated particles in header */}
                <AnimatedBackground variant="leaves" count={8} />

                {/* Header Content - Side by Side */}
                <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                    className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6"
                >
                    <div className="grid lg:grid-cols-2 gap-8 items-center">
                        {/* Left: Text Content */}
                        <div>
                            <motion.div variants={fadeInUp} className="flex items-center gap-5">
                                <motion.div
                                    whileHover={{ scale: 1.05, rotate: 5 }}
                                    className="w-20 h-20 rounded-3xl bg-gradient-to-br from-white/25 to-white/5 backdrop-blur-md flex items-center justify-center shadow-2xl border border-white/30"
                                >
                                    <Send className="w-10 h-10 text-white drop-shadow-lg" />
                                </motion.div>
                                <div>
                                    <motion.h1
                                        variants={fadeInUp}
                                        className="text-4xl sm:text-5xl font-extrabold text-white drop-shadow-lg"
                                    >
                                        Laporkan Masalah
                                    </motion.h1>
                                    <motion.p
                                        variants={fadeInUp}
                                        className="text-lg text-emerald-100/90 mt-2 max-w-xl"
                                    >
                                        Bantu kami memantau kondisi lingkungan di sekitar Anda. Setiap laporan berharga!
                                    </motion.p>
                                </div>
                            </motion.div>

                            {/* Stats bar */}
                            <motion.div
                                variants={fadeInUp}
                                className="mt-8 flex flex-wrap gap-4"
                            >
                                {[
                                    { icon: FileText, label: 'Laporan Terverifikasi', value: '2,847' },
                                    { icon: MapPinned, label: 'Lokasi Terpantau', value: '156' },
                                ].map((stat, i) => (
                                    <motion.div
                                        key={i}
                                        whileHover={{ scale: 1.02, y: -2 }}
                                        className="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-5 py-3 rounded-2xl border border-white/20 shadow-lg"
                                    >
                                        <stat.icon className="w-5 h-5 text-emerald-300" />
                                        <div>
                                            <p className="text-xs text-emerald-200/80">{stat.label}</p>
                                            <p className="text-lg font-bold text-white">{stat.value}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>
                        </div>

                        {/* Right: Animated Eco Illustration */}
                        <motion.div
                            variants={fadeInUp}
                            className="hidden lg:flex items-center justify-center h-96 gap-4"
                        >
                            {/* Report Process Steps Animation on left */}
                            <div className="hidden xl:block w-36 h-80">
                                <ReportProcessAnimation />
                            </div>
                            {/* Mini Window Animation on right */}
                            <MiniWindowAnimation />
                        </motion.div>
                    </div>
                </motion.div>

                {/* Decorative wave with pattern background */}
                <div className="absolute bottom-0 left-0 right-0 overflow-hidden">
                    <svg viewBox="0 0 1440 60" fill="none" className="w-full" preserveAspectRatio="none">
                        <defs>
                            <pattern id="wavePattern" x="0" y="0" width="400" height="400" patternUnits="userSpaceOnUse">
                                <image href="/images/eco-pattern-bg.png" x="0" y="0" width="400" height="400" />
                            </pattern>
                        </defs>
                        <path
                            d="M0 60L60 55C120 50 240 40 360 35C480 30 600 30 720 32.5C840 35 960 40 1080 42.5C1200 45 1320 45 1380 45L1440 45V60H1380C1320 60 1200 60 1080 60C960 60 840 60 720 60C600 60 480 60 360 60C240 60 120 60 60 60H0Z"
                            fill="url(#wavePattern)"
                        />
                    </svg>
                </div>
            </motion.div>

            {/* Main Content */}
            <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                {/* Intro Card - What is Lapor */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-8"
                >
                    <SpotlightCard gradientFrom="orange" gradientTo="amber" coloredBg={true}>
                        <CardContent className="py-6">
                            <div className="grid md:grid-cols-2 gap-6 items-center">
                                {/* Left: Content */}
                                <div>
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/30">
                                            <MessageSquare className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-slate-900">Apa itu Lapor?</h2>
                                            <p className="text-sm text-slate-500">Suara Anda untuk Lingkungan Lebih Baik</p>
                                        </div>
                                    </div>
                                    <p className="text-slate-700 mb-4">
                                        Lapor adalah platform partisipatif yang memungkinkan warga untuk melaporkan
                                        masalah lingkungan di sekitar mereka. Setiap laporan Anda membantu pemerintah
                                        dan komunitas untuk mengambil tindakan nyata dalam meningkatkan kualitas lingkungan.
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                                            📍 Lokasi Real-time
                                        </span>
                                        <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
                                            📸 Upload Foto
                                        </span>
                                        <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                                            ✅ Tracking Status
                                        </span>
                                    </div>
                                </div>
                                {/* Right: Image Illustration */}
                                <div className="relative h-full min-h-[200px] rounded-xl overflow-hidden shadow-lg border border-white/50 group">
                                    <div
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{ backgroundImage: 'url(/images/lapor-community.png)' }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                                    <div className="absolute bottom-4 left-4 right-4">
                                        <div className="flex items-center gap-2 text-white/90 mb-1">
                                            <Users className="w-4 h-4" />
                                            <span className="text-xs font-medium uppercase tracking-wider">Community Power</span>
                                        </div>
                                        <p className="text-white text-sm font-medium">Bersama menjaga lingkungan kita</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </SpotlightCard>
                </motion.div>

                <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                    className="grid lg:grid-cols-2 gap-6"
                >
                    {/* Form Card - Neo-Glass Spotlight */}
                    <motion.div variants={fadeInUp}>
                        <SpotlightCard gradientFrom="emerald" gradientTo="teal" coloredBg={true}>
                            <CardHeader className="border-b border-blue-200/50">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                                        <FileText className="w-5 h-5 text-white" />
                                    </div>
                                    <h2 className="text-xl font-bold text-slate-900">Detail Laporan</h2>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <motion.div whileFocus={{ scale: 1.01 }}>
                                        <Select
                                            id="region"
                                            label="Wilayah *"
                                            value={regionId}
                                            onChange={(e) => handleRegionChange(e.target.value)}
                                            options={[
                                                { value: '', label: 'Pilih Wilayah' },
                                                ...regions.map(r => ({ value: r.id.toString(), label: r.name }))
                                            ]}
                                        />
                                    </motion.div>

                                    <Select
                                        id="category"
                                        label="Kategori Masalah *"
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        options={[
                                            { value: '', label: 'Pilih Kategori' },
                                            { value: 'sampah', label: '🗑️ Sampah' },
                                            { value: 'udara', label: '💨 Polusi Udara' },
                                            { value: 'air', label: '💧 Pencemaran Air' },
                                            { value: 'banjir', label: '🌊 Banjir / Genangan' },
                                            { value: 'kebisingan', label: '🔊 Kebisingan' },
                                            { value: 'penghijauan', label: '🌳 Penghijauan' },
                                        ]}
                                    />

                                    <Textarea
                                        id="description"
                                        label="Deskripsi Masalah *"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Jelaskan masalah yang Anda temukan secara detail..."
                                        rows={4}
                                    />

                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                                            <MapPin className="w-4 h-4 inline mr-1" />
                                            Lokasi *
                                        </label>
                                        {position ? (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 px-4 py-3 rounded-xl border border-emerald-300"
                                            >
                                                <MapPin className="w-4 h-4 text-emerald-400" />
                                                <span className="font-mono">{position[0].toFixed(6)}, {position[1].toFixed(6)}</span>
                                            </motion.div>
                                        ) : (
                                            <p className="text-sm text-slate-600 italic bg-blue-50 px-4 py-3 rounded-xl border border-dashed border-blue-300">
                                                ↗ Klik pada peta untuk menandai lokasi
                                            </p>
                                        )}
                                    </div>

                                    {/* Photo Upload */}
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                                            <Camera className="w-4 h-4 inline mr-1" />
                                            Foto Bukti (Opsional)
                                        </label>
                                        <ImageUpload
                                            onUploadComplete={(url) => setPhotoUrl(url)}
                                            onUploadError={(err) => setError(err)}
                                            disabled={loading}
                                        />
                                        {photoUrl && (
                                            <motion.p
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="text-sm text-emerald-600 mt-2 flex items-center gap-1"
                                            >
                                                ✓ Foto berhasil diunggah
                                            </motion.p>
                                        )}
                                    </div>

                                    {error && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="flex items-center gap-2 text-red-700 text-sm bg-red-50 px-4 py-3 rounded-xl border border-red-300"
                                        >
                                            <AlertCircle className="w-4 h-4" />
                                            {error}
                                        </motion.div>
                                    )}

                                    <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                                        <Button
                                            type="submit"
                                            className="w-full py-4 text-lg font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-lg shadow-emerald-600/30 hover:shadow-xl hover:shadow-emerald-600/40 transition-all duration-300"
                                            disabled={loading}
                                        >
                                            {loading ? (
                                                <>
                                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                                    Mengirim...
                                                </>
                                            ) : (
                                                <>
                                                    <Send className="w-5 h-5 mr-2" />
                                                    Kirim Laporan
                                                </>
                                            )}
                                        </Button>
                                    </motion.div>
                                </form>
                            </CardContent>
                        </SpotlightCard>
                    </motion.div>

                    {/* Map Card - Neo-Glass Spotlight */}
                    <motion.div variants={fadeInUp}>
                        <SpotlightCard gradientFrom="blue" gradientTo="cyan" coloredBg={true}>
                            <CardHeader className="border-b border-blue-200/50">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
                                        <MapPinned className="w-5 h-5 text-white" />
                                    </div>
                                    <h2 className="text-xl font-bold text-slate-900">Pilih Lokasi di Peta</h2>
                                </div>
                            </CardHeader>
                            <CardContent className="p-0" style={{ height: '440px' }}>
                                {isMounted && (
                                    <>
                                        <link
                                            rel="stylesheet"
                                            href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
                                            integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
                                            crossOrigin=""
                                        />
                                        <MapContainer
                                            center={position || [-6.2088, 106.8456]}
                                            zoom={11}
                                            style={{ height: '100%', width: '100%' }}
                                            className="rounded-b-2xl"
                                        >
                                            <TileLayer
                                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            />
                                            <MapWithClick onLocationSelect={handleLocationSelect} />
                                            {position && <Marker position={position} />}
                                        </MapContainer>
                                    </>
                                )}
                            </CardContent>
                        </SpotlightCard>
                    </motion.div>
                </motion.div>

                {/* Info Box - Premium Spotlight */}
                <motion.div
                    variants={fadeInUp}
                    initial="initial"
                    animate="animate"
                    className="mt-8"
                >
                    <SpotlightCard gradientFrom="purple" gradientTo="indigo" coloredBg={true}>
                        <CardContent className="py-5">
                            <div className="flex items-start gap-4">
                                <motion.div
                                    animate={{ rotate: [0, 10, -10, 0] }}
                                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                                    className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-purple-500/30"
                                >
                                    <AlertCircle className="w-6 h-6 text-white" />
                                </motion.div>
                                <div>
                                    <h3 className="font-bold text-slate-900 mb-2 text-lg">Informasi Penting</h3>
                                    <ul className="text-sm text-slate-700 space-y-1.5">
                                        <li className="flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
                                            Laporan akan diverifikasi oleh tim moderator kami
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
                                            Data pribadi Anda tidak akan ditampilkan secara publik
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
                                            Laporan yang terverifikasi akan muncul di peta
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
                                            Hindari pelaporan palsu atau duplikat
                                        </li>
                                    </ul>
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
