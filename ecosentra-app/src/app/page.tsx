'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import {
  ArrowRight,
  BarChart3,
  Map,
  FileText,
  Database,
  Lightbulb,
  Leaf,
  Shield,
  Users,
  TrendingUp,
  Building2,
  GraduationCap,
  Heart,
  Globe,
  Sparkles,
  CheckCircle,
  Play,
  ChevronLeft,
  ChevronRight,
  Award
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import HeroMockup from '@/components/home/HeroMockup'
import ImpactCalculator from '@/components/home/ImpactCalculator'
import LiveStreamWidget from '@/components/home/LiveStreamWidget'
import CommunityPulse from '@/components/home/CommunityPulse'
import GamificationCard from '@/components/home/GamificationCard'
import WaveDivider from '@/components/ui/WaveDivider'

// ============================================
// DATA CONFIGURATIONS
// ============================================

const features = [
  {
    icon: BarChart3,
    title: 'Dashboard Interaktif',
    description: 'Pantau indikator lingkungan secara real-time dengan visualisasi data komprehensif.',
    gradient: 'from-emerald-500 to-teal-500',
    href: '/dashboard',
  },
  {
    icon: Map,
    title: 'Peta Risiko',
    description: 'Lihat sebaran masalah lingkungan di peta interaktif dengan overlay risiko wilayah.',
    gradient: 'from-teal-500 to-cyan-500',
    href: '/peta',
  },
  {
    icon: FileText,
    title: 'Laporan Warga',
    description: 'Laporkan masalah lingkungan di sekitar Anda dan bantu tingkatkan kualitas data.',
    gradient: 'from-cyan-500 to-blue-500',
    href: '/lapor',
  },
  {
    icon: Database,
    title: 'Data Terbuka',
    description: 'Akses dan unduh data lingkungan terkurasi untuk penelitian dan analisis.',
    gradient: 'from-violet-500 to-purple-500',
    href: '/data',
  },
  {
    icon: Lightbulb,
    title: 'Insight AI',
    description: 'Dapatkan rekomendasi dan analisis berbasis kecerdasan buatan.',
    gradient: 'from-amber-500 to-orange-500',
    href: '/insight',
  },
  {
    icon: GraduationCap,
    title: 'Belajar Lingkungan',
    description: 'Edukasi interaktif tentang isu lingkungan dan cara menjaga alam sekitar.',
    gradient: 'from-indigo-500 to-blue-500',
    href: '/belajar',
  },
]

// Additional features for the extended grid
const moreFeatures = [
  {
    icon: Leaf,
    title: 'Aksi Hijau',
    description: 'Ikuti tantangan dan aksi lingkungan untuk dampak nyata.',
    gradient: 'from-green-500 to-emerald-500',
    href: '/aksi-hijau',
  },
  {
    icon: Globe,
    title: 'Zona Lingkungan',
    description: 'Pemetaan zona kelayakan huni berdasarkan indikator lingkungan.',
    gradient: 'from-teal-500 to-green-500',
    href: '/zona',
  },
  {
    icon: Heart,
    title: 'Kesehatan Lingkungan',
    description: 'Pantau indikator kesehatan berbasis kondisi lingkungan sekitar.',
    gradient: 'from-rose-500 to-red-500',
    href: '/kesehatan',
  },
  {
    icon: TrendingUp,
    title: 'Stress Index',
    description: 'Monitor tingkat stres lingkungan dengan indikator terpadu.',
    gradient: 'from-orange-500 to-amber-500',
    href: '/stress',
  },
  {
    icon: Leaf,
    title: 'Pohon Kota',
    description: 'Data dan pemetaan pohon untuk penghijauan kota.',
    gradient: 'from-lime-500 to-green-500',
    href: '/pohon',
  },
  {
    icon: Map,
    title: 'Ruang Terbuka Hijau',
    description: 'Eksplorasi dan pantau kualitas ruang terbuka hijau.',
    gradient: 'from-emerald-600 to-teal-600',
    href: '/rth',
  },
  {
    icon: Shield,
    title: 'Zona Rentan',
    description: 'Identifikasi wilayah dengan kerentanan lingkungan tinggi.',
    gradient: 'from-red-500 to-rose-500',
    href: '/rentan',
  },
  {
    icon: Shield,
    title: 'Darurat Lingkungan',
    description: 'Sistem peringatan dini untuk bencana dan darurat lingkungan.',
    gradient: 'from-red-600 to-orange-500',
    href: '/darurat',
  },
  {
    icon: CheckCircle,
    title: 'Kepatuhan Regulasi',
    description: 'Pantau kepatuhan terhadap regulasi lingkungan.',
    gradient: 'from-blue-500 to-indigo-500',
    href: '/kepatuhan',
  },
  {
    icon: Users,
    title: 'Komunitas',
    description: 'Bergabung dengan komunitas peduli lingkungan.',
    gradient: 'from-purple-500 to-pink-500',
    href: '/komunitas',
  },
  {
    icon: TrendingUp,
    title: 'Leaderboard',
    description: 'Lihat peringkat kontributor terbaik EcoSentra.',
    gradient: 'from-yellow-500 to-orange-500',
    href: '/leaderboard',
  },
  {
    icon: Sparkles,
    title: 'Badge & Reward',
    description: 'Kumpulkan badge dan reward dari kontribusi Anda.',
    gradient: 'from-amber-400 to-yellow-500',
    href: '/badge',
  },
]

const stats = [
  { value: 10, suffix: '', label: 'Wilayah Terpantau', icon: Map, color: 'from-cyan-400 to-blue-500' },
  { value: 600, suffix: '+', label: 'Data Kualitas Udara', icon: TrendingUp, color: 'from-emerald-400 to-green-500' },
  { value: 150, suffix: '+', label: 'Laporan Warga', icon: Users, color: 'from-amber-400 to-orange-500' },
  { value: 3, suffix: '', label: 'Sumber Data', icon: Database, color: 'from-purple-400 to-pink-500' },
]

const benefits = [
  {
    icon: Users,
    title: 'Untuk Warga',
    description: 'Akses informasi kualitas lingkungan secara transparan dan laporkan masalah dengan mudah.',
    image: '/images/homepage/benefit-citizen.png',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    icon: Building2,
    title: 'Untuk Pemerintah',
    description: 'Data terintegrasi untuk pengambilan keputusan kebijakan lingkungan yang lebih cepat dan tepat.',
    image: '/images/homepage/benefit-government.png',
    color: 'from-blue-500 to-indigo-500',
  },
  {
    icon: Heart,
    title: 'Untuk Lingkungan',
    description: 'Deteksi dini masalah ekologi dan aksi kolaboratif untuk perlindungan alam.',
    image: '/images/homepage/benefit-environment.png',
    color: 'from-green-500 to-emerald-500',
  },
]

const targetUsers = [
  {
    icon: Users,
    title: 'Masyarakat Umum',
    description: 'Warga yang peduli dan ingin berkontribusi',
    color: 'from-emerald-400 to-teal-500',
  },
  {
    icon: Building2,
    title: 'Pemerintah Daerah',
    description: 'Dinas dan instansi terkait lingkungan',
    color: 'from-blue-400 to-indigo-500',
  },
  {
    icon: GraduationCap,
    title: 'Akademisi & Peneliti',
    description: 'Riset berbasis data lingkungan terbuka',
    color: 'from-purple-400 to-violet-500',
  },
  {
    icon: Globe,
    title: 'Aktivis Lingkungan',
    description: 'Advokasi dan kampanye berbasis bukti',
    color: 'from-green-400 to-emerald-500',
  },
]

const steps = [
  {
    num: 1,
    title: 'Kumpulkan Data',
    desc: 'Data kualitas udara, sampah, dan laporan warga dikumpulkan dari berbagai sumber.',
    gradient: 'from-emerald-500 to-emerald-600',
  },
  {
    num: 2,
    title: 'Fusion & Analisis',
    desc: 'Data distandarisasi, dibersihkan, dan digabungkan menjadi indikator lingkungan terpadu.',
    gradient: 'from-teal-500 to-teal-600',
  },
  {
    num: 3,
    title: 'Insight & Aksi',
    desc: 'AI memberikan rekomendasi aksi berdasarkan analisis data untuk perbaikan lingkungan.',
    gradient: 'from-cyan-500 to-cyan-600',
  },
]

const galleryImages = [
  { src: '/images/homepage/screenshot-dashboard.png', alt: 'Dashboard EcoSentra', title: 'Dashboard Interaktif' },
  { src: '/images/homepage/screenshot-map.png', alt: 'Peta Risiko', title: 'Peta Risiko Wilayah' },
  { src: '/images/homepage/screenshot-report.png', alt: 'Form Laporan', title: 'Sistem Pelaporan' },
]

// ============================================
// ANIMATED COUNTER COMPONENT
// ============================================

function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true })

  useEffect(() => {
    if (isInView) {
      const duration = 2000
      const steps = 60
      const increment = value / steps
      let current = 0
      const timer = setInterval(() => {
        current += increment
        if (current >= value) {
          setCount(value)
          clearInterval(timer)
        } else {
          setCount(Math.floor(current))
        }
      }, duration / steps)
      return () => clearInterval(timer)
    }
  }, [isInView, value])

  return <span ref={ref}>{count}{suffix}</span>
}

// ============================================
// FLOATING PARTICLES COMPONENT
// ============================================

function FloatingParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-white/20 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [-20, -100, -20],
            x: [0, Math.random() * 50 - 25, 0],
            opacity: [0, 1, 0],
            scale: [0, 1, 0],
          }}
          transition={{
            duration: 5 + Math.random() * 5,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  )
}

// ============================================
// MAIN HOMEPAGE COMPONENT
// ============================================

export default function HomePage() {
  const [galleryIndex, setGalleryIndex] = useState(0)
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  })
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0])
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.8])

  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  }

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const scaleIn = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } }
  }

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      <Navbar />

      {/* ===========================================
          SECTION 1: HERO JUMBOTRON
          =========================================== */}
      <motion.section
        ref={heroRef}
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative overflow-hidden min-h-screen flex items-center justify-center"
      >
        {/* Aurora Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900 via-teal-800 to-cyan-900 animate-aurora" />

        {/* Radial gradient overlays */}
        <div className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-gradient-radial from-emerald-400/30 to-transparent rounded-full blur-3xl animate-dramatic-float" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-gradient-radial from-teal-400/20 to-transparent rounded-full blur-3xl animate-float-delayed" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-gradient-radial from-cyan-500/10 to-transparent rounded-full blur-3xl" />

        {/* Floating Particles */}
        <FloatingParticles />

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5" />

        {/* Dark vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />

        {/* Content */}
        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            {/* Text Content */}
            <motion.div
              className="flex-1 text-center lg:text-left"
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
            >
              {/* Badge */}
              <motion.div
                variants={fadeInUp}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full mb-6"
              >
                <Sparkles className="w-4 h-4 text-emerald-300" />
                <span className="text-sm text-white/90">Platform Lingkungan Digital #1</span>
              </motion.div>

              {/* Headline with EcoSentra shimmer */}
              <motion.h1
                variants={fadeInUp}
                className="font-aesthetic text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-4 leading-tight"
              >
                Wujudkan Kota Sehat
                <br />
                <span className="relative inline-block">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 animate-text-shimmer">
                    Bersama EcoSentra
                  </span>
                  {/* Curved underline decoration */}
                  <svg
                    className="absolute -bottom-2 left-0 w-full h-4"
                    viewBox="0 0 300 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M0 15 Q75 5 150 15 Q225 25 300 15"
                      stroke="url(#underlineGradient)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <defs>
                      <linearGradient id="underlineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#6ee7b7" />
                        <stop offset="50%" stopColor="#5eead4" />
                        <stop offset="100%" stopColor="#67e8f9" />
                      </linearGradient>
                    </defs>
                  </svg>
                </span>
              </motion.h1>

              {/* Subheadline */}
              <motion.p
                variants={fadeInUp}
                className="text-xl lg:text-2xl text-emerald-200/90 font-medium mb-4"
              >
                Mari Jaga Lingkungan, Mulai dari Sini.
              </motion.p>

              {/* Description */}
              <motion.p
                variants={fadeInUp}
                className="text-lg text-white/80 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed"
              >
                Rasakan pengalaman baru dalam menjaga bumi melalui website EcoSentra.
                Platform digital interaktif yang menghubungkan kepedulianmu dengan aksi nyata di sekitarmu.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                variants={fadeInUp}
                className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
              >
                <Link href="/dashboard">
                  <Button
                    size="lg"
                    className="group relative overflow-hidden bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-2xl shadow-emerald-900/50 hover:shadow-emerald-500/60 hover:scale-105 transition-all duration-300 rounded-xl px-8 py-4 font-bold text-base border-2 border-emerald-400/30 animate-glow-pulse"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      Jelajahi Dashboard
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </Button>
                </Link>
                <Link href="/lapor">
                  <Button
                    size="lg"
                    variant="outline"
                    className="relative overflow-hidden border-2 border-white/50 text-white bg-white/10 backdrop-blur-md hover:bg-white/20 hover:scale-105 transition-all duration-300 rounded-xl px-8 py-4 font-bold text-base"
                  >
                    Laporkan Masalah
                  </Button>
                </Link>
              </motion.div>
            </motion.div>

            {/* Hero Interactive Map Mockup */}
            <motion.div
              className="flex-1 relative"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <HeroMockup />
            </motion.div>
          </div>

          {/* Stats Cards */}
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {stats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={index}
                  variants={scaleIn}
                  className="group relative overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 text-center transition-all duration-500 hover:-translate-y-2 hover:bg-white/10"
                  whileHover={{ scale: 1.05 }}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-20 transition-opacity duration-500`} />
                  <div className="mx-auto mb-3 w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                    <Icon className={`w-6 h-6 text-transparent bg-clip-text bg-gradient-to-br ${stat.color}`} style={{ color: 'white' }} />
                  </div>
                  <div className={`text-3xl font-display font-bold mb-1 text-transparent bg-clip-text bg-gradient-to-br ${stat.color}`}>
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-sm text-slate-300">{stat.label}</div>
                </motion.div>
              )
            })}
          </motion.div>
        </div>

        {/* Wave decoration */}
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white" />
          </svg>
        </div>
      </motion.section>

      {/* ===========================================
          SECTION 2: TENTANG ECOSENTRA
          =========================================== */}
      <section className="py-24 bg-white relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-emerald-100 to-transparent rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-teal-100 to-transparent rounded-full blur-3xl opacity-50" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Image Side */}
            <motion.div
              className="relative"
              initial={{ opacity: 0, x: -100 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="relative aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-emerald-100 to-teal-100 shadow-2xl">
                <Image
                  src="/images/homepage/about-mascot.png"
                  alt="Tentang EcoSentra Illustration"
                  fill
                  className="object-contain p-4 transform transition-transform duration-700 hover:scale-105"
                  priority
                />
              </div>

              {/* Floating stats card */}
              <motion.div
                className="absolute -bottom-6 -right-6 bg-white rounded-2xl p-6 shadow-2xl border border-emerald-100"
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900">100%</div>
                    <div className="text-sm text-slate-500">Data Terverifikasi</div>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Text Side */}
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-full mb-6">
                <Globe className="w-4 h-4 text-emerald-600" />
                <span className="text-sm font-medium text-emerald-700">Tentang Kami</span>
              </div>

              <h2 className="font-display text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
                Apa itu <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">EcoSentra</span>?
              </h2>

              <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                <strong>EcoSentra</strong> adalah platform digital inovatif yang mengintegrasikan berbagai sumber data lingkungan
                untuk memberikan gambaran komprehensif tentang kondisi ekologi di sekitar Anda.
              </p>

              <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                Dengan menggabungkan teknologi AI, data terbuka, dan partisipasi warga, EcoSentra memungkinkan
                pengambilan keputusan berbasis bukti untuk menciptakan lingkungan yang lebih sehat dan berkelanjutan.
              </p>

              <div className="space-y-4">
                {[
                  'Integrasi data dari berbagai sumber resmi',
                  'Analisis AI untuk insight yang actionable',
                  'Partisipasi warga dalam pelaporan',
                  'Transparansi data untuk semua'
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="w-6 h-6 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-slate-700">{item}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===========================================
          SECTION 3: FITUR UNGGULAN
          =========================================== */}
      <section className="py-24 relative overflow-hidden bg-gradient-to-br from-slate-50 via-emerald-50/30 to-teal-50/50">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-100/40 via-transparent to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
              Fitur <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Unggulan</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Platform komprehensif dengan 18+ fitur untuk memantau dan menjaga lingkungan secara digital.
            </p>
          </motion.div>

          {/* Main Features Grid */}
          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.div key={index} variants={fadeInUp}>
                  <Link href={feature.href}>
                    <div className="group relative bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 border border-slate-100 overflow-hidden cursor-pointer h-full">
                      {/* Gradient overlay on hover */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />

                      {/* Icon */}
                      <motion.div
                        className={`w-16 h-16 mb-6 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}
                        whileHover={{ rotate: 5 }}
                      >
                        <Icon className="w-8 h-8 text-white" />
                      </motion.div>

                      <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-emerald-700 transition-colors">
                        {feature.title}
                      </h3>
                      <p className="text-slate-600 leading-relaxed mb-4">
                        {feature.description}
                      </p>
                      <div className="flex items-center text-emerald-600 font-medium group-hover:translate-x-2 transition-transform">
                        Jelajahi <ArrowRight className="w-4 h-4 ml-2" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </motion.div>

          {/* More Features Grid */}
          <motion.div
            className="mt-12"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h3 className="text-2xl font-bold text-slate-900 text-center mb-8">
              Lebih Banyak Fitur
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {moreFeatures.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link href={feature.href}>
                      <div className="group relative bg-white rounded-2xl p-5 shadow-md hover:shadow-xl transition-all duration-300 border border-slate-100 overflow-hidden cursor-pointer h-full">
                        <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />

                        <div className={`w-12 h-12 mb-4 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>

                        <h4 className="text-base font-bold text-slate-900 mb-2 group-hover:text-emerald-700 transition-colors">
                          {feature.title}
                        </h4>
                        <p className="text-sm text-slate-500 leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===========================================
          SECTION 4: MANFAAT & DAMPAK
          =========================================== */}
      <section className="py-24 pt-32 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
        {/* Wave divider from Fitur */}
        <WaveDivider position="top" fill="#f0fdf4" />

        {/* Background effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/30 via-transparent to-transparent" />
        <div className="absolute top-20 right-[20%] w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-[10%] w-64 h-64 bg-teal-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-6">
              Manfaat & <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">Dampak</span>
            </h2>
            <p className="text-xl text-slate-300 max-w-2xl mx-auto">
              EcoSentra memberikan nilai bagi semua pemangku kepentingan lingkungan.
            </p>
          </motion.div>

          <motion.div
            className="grid md:grid-cols-3 gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon
              return (
                <motion.div
                  key={index}
                  variants={scaleIn}
                  whileHover={{ y: -10 }}
                  className="group text-center"
                >
                  {/* Image */}
                  <div className={`relative w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-br ${benefit.color} p-1 shadow-xl group-hover:scale-110 transition-transform duration-300`}>
                    <div className="w-full h-full bg-slate-800 rounded-full flex items-center justify-center">
                      <Icon className="w-12 h-12 text-emerald-400" />
                    </div>
                  </div>

                  <h3 className="text-2xl font-bold text-white mb-3">{benefit.title}</h3>
                  <p className="text-slate-400 leading-relaxed">{benefit.description}</p>
                </motion.div>
              )
            })}
          </motion.div>

          {/* Impact Calculator */}
          <motion.div
            className="mt-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <ImpactCalculator />
          </motion.div>
        </div>
      </section>

      {/* ===========================================
          SECTION 5: TARGET PENGGUNA
          =========================================== */}
      <section className="py-24 pt-32 bg-gradient-to-br from-white via-emerald-50 to-teal-50 relative overflow-hidden">
        {/* Wave divider from Manfaat */}
        <WaveDivider position="top" fill="#0f172a" flip />

        {/* Background decorations */}
        <div className="absolute top-20 right-[10%] w-80 h-80 bg-gradient-to-br from-emerald-200/50 to-teal-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-[15%] w-64 h-64 bg-gradient-to-br from-cyan-200/40 to-emerald-200/30 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
              Siapa yang Menggunakan <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">EcoSentra</span>?
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Platform untuk semua yang peduli lingkungan.
            </p>
          </motion.div>

          <motion.div
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {targetUsers.map((user, index) => {
              const Icon = user.icon
              return (
                <motion.div
                  key={index}
                  variants={scaleIn}
                  whileHover={{ y: -10, scale: 1.05 }}
                  className="relative bg-white/80 backdrop-blur-xl border border-emerald-100 rounded-2xl p-6 text-center group hover:bg-white hover:shadow-xl transition-all duration-300"
                >
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${user.color} flex items-center justify-center shadow-xl`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{user.title}</h3>
                  <p className="text-sm text-slate-600">{user.description}</p>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* ===========================================
          SECTION 6: KOMUNITAS AKTIF
          =========================================== */}
      <section className="py-24 pt-32 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
        {/* Wave divider from Target */}
        <WaveDivider position="top" fill="#f0fdf4" flip />

        {/* Background effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-900/20 via-transparent to-transparent" />
        <div className="absolute top-20 left-[10%] w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-20 right-[10%] w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1s' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/20 border border-emerald-500/30 rounded-full mb-6">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-emerald-300">Live Activity</span>
            </div>
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-6">
              Komunitas <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Aktif</span>
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Pantau aktivitas komunitas EcoSentra secara real-time. Setiap laporan, aksi, dan kontribusi tercatat.
            </p>
          </motion.div>

          <div className="flex justify-center">
            <motion.div
              className="w-full max-w-md"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <CommunityPulse />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===========================================
          SECTION 7: GAMIFIKASI & REWARD
          =========================================== */}
      <section className="py-24 pt-32 bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-900 relative overflow-hidden">
        {/* Wave divider from Komunitas */}
        <WaveDivider position="top" fill="#0f172a" />

        {/* Background effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-500/10 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-teal-500/10 via-transparent to-transparent" />
        <FloatingParticles />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Content */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/20 border border-emerald-500/30 rounded-full mb-6">
                <Sparkles className="w-4 h-4 text-emerald-300" />
                <span className="text-sm font-medium text-emerald-300">Level Up!</span>
              </div>
              <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-6">
                Gamifikasi & <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Reward</span>
              </h2>
              <p className="text-xl text-slate-300 mb-8">
                Kontribusi Anda tidak sia-sia. Kumpulkan XP, naik level, dan dapatkan badge eksklusif sambil menjaga lingkungan.
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-4 text-slate-300">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                    <Award className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-white">12+ Badge Unik</div>
                    <div className="text-sm text-slate-400">Dari Pemula hingga Legend</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-slate-300">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-white">5 Level Progression</div>
                    <div className="text-sm text-slate-400">Pemula → Explorer → Guardian → Champion → Legend</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-slate-300">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-white">Leaderboard Global</div>
                    <div className="text-sm text-slate-400">Bersaing dengan kontributor lain</div>
                  </div>
                </div>
              </div>

              <motion.div className="mt-8" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link href="/leaderboard">
                  <Button className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 font-bold px-8 py-4 rounded-xl shadow-lg">
                    Lihat Leaderboard
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
              </motion.div>
            </motion.div>

            {/* Right: Gamification Card */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <GamificationCard />
            </motion.div>
          </div>
        </div>

        {/* Wave divider to Cara Kerja */}
        <WaveDivider position="bottom" fill="#ecfdf5" />
      </section>

      {/* ===========================================
          SECTION 6: CARA KERJA
          =========================================== */}
      <section className="py-24 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 relative overflow-hidden">
        <div className="absolute top-20 right-[10%] w-96 h-96 bg-gradient-to-br from-emerald-300/30 to-teal-400/20 rounded-full blur-3xl animate-float-slow" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
              Bagaimana EcoSentra <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Bekerja</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Teknologi canggih yang bekerja di balik layar, disederhanakan untuk Anda.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-24 left-[16%] right-[16%] h-1 bg-gradient-to-r from-emerald-200 via-teal-200 to-cyan-200 rounded-full" />

            {steps.map((step, index) => (
              <motion.div
                key={index}
                className="relative group pt-8"
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
              >
                <motion.div
                  className={`w-32 h-32 mx-auto mb-10 rounded-3xl bg-gradient-to-br ${step.gradient} p-1 shadow-2xl transform transition-all duration-500 group-hover:scale-110 group-hover:-translate-y-2 relative z-10`}
                  whileHover={{ rotate: 3 }}
                >
                  <div className="w-full h-full bg-white/90 backdrop-blur-sm rounded-[20px] flex items-center justify-center">
                    <span className={`text-5xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-br ${step.gradient}`}>
                      {step.num}
                    </span>
                  </div>
                </motion.div>

                <div className="text-center px-6">
                  <h3 className="text-2xl font-bold mb-4 text-slate-900 group-hover:text-emerald-700 transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-slate-600 leading-relaxed text-lg">
                    {step.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===========================================
          SECTION 7: GALERI SHOWCASE
          =========================================== */}
      <section className="py-24 pt-32 bg-slate-900 relative overflow-hidden">
        {/* Wave divider from Cara Kerja */}
        <WaveDivider position="top" fill="#ecfdf5" flip />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-6">
              Lihat <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">EcoSentra</span> Beraksi
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Tampilan platform yang intuitif dan mudah digunakan.
            </p>
          </motion.div>

          {/* Gallery Carousel */}
          <div className="relative">
            <motion.div
              className="relative aspect-[16/9] max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-200"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              {/* Placeholder for screenshots */}
              <div className="w-full h-full bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center">
                <div className="text-center text-emerald-600/60">
                  <Play className="w-20 h-20 mx-auto mb-4" />
                  <p className="font-medium">{galleryImages[galleryIndex].title}</p>
                  <p className="text-sm mt-2">
                    Letakkan: <code className="text-emerald-700">{galleryImages[galleryIndex].src}</code>
                  </p>
                </div>
              </div>
              {/* Uncomment when images ready */}
              {/* <Image src={galleryImages[galleryIndex].src} alt={galleryImages[galleryIndex].alt} fill className="object-cover" /> */}
            </motion.div>

            {/* Navigation */}
            <div className="flex justify-center gap-4 mt-8">
              <button
                onClick={() => setGalleryIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)}
                className="p-3 bg-emerald-100 hover:bg-emerald-200 rounded-full transition-colors"
              >
                <ChevronLeft className="w-6 h-6 text-emerald-700" />
              </button>
              <div className="flex items-center gap-2">
                {galleryImages.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setGalleryIndex(idx)}
                    className={`w-3 h-3 rounded-full transition-all ${idx === galleryIndex ? 'bg-emerald-600 w-8' : 'bg-emerald-200'}`}
                  />
                ))}
              </div>
              <button
                onClick={() => setGalleryIndex((prev) => (prev + 1) % galleryImages.length)}
                className="p-3 bg-emerald-100 hover:bg-emerald-200 rounded-full transition-colors"
              >
                <ChevronRight className="w-6 h-6 text-emerald-700" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ===========================================
          SECTION 8: CTA
          =========================================== */}
      <section className="py-32 relative overflow-hidden bg-slate-900">
        {/* Aurora Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-[50%] -left-[20%] w-[150%] h-[150%] bg-gradient-to-b from-emerald-500/20 via-teal-500/10 to-transparent rounded-[100%] blur-3xl animate-spin-slow" />
          <div className="absolute top-[20%] right-[10%] w-[800px] h-[800px] bg-gradient-radial from-cyan-500/20 to-transparent blur-3xl animate-pulse-glow" />
        </div>

        <FloatingParticles />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: CTA Content */}
            <motion.div
              className="text-center lg:text-left"
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-8 leading-tight">
                Siap Membuat <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 animate-text-shimmer">
                  Perubahan Nyata?
                </span>
              </h2>

              <p className="text-xl md:text-2xl text-slate-300 mb-12 max-w-2xl">
                Bergabunglah dengan komunitas EcoSentra. Satu data, satu laporan, satu langkah kecil untuk bumi yang lebih baik.
              </p>

              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-block"
              >
                <Link href="/dashboard">
                  <Button size="lg" className="h-16 bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 text-lg font-bold px-12 rounded-2xl shadow-[0_0_40px_-10px_rgba(16,185,129,0.6)] hover:shadow-[0_0_60px_-10px_rgba(16,185,129,0.8)] transition-all duration-300 border-2 border-emerald-400/50 animate-glow-pulse">
                    <span className="flex items-center gap-3">
                      Mulai Sekarang
                      <ArrowRight className="w-6 h-6" />
                    </span>
                  </Button>
                </Link>
              </motion.div>

              {/* Trust badges */}
              <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row gap-8 justify-center lg:justify-start items-center text-slate-400 text-sm">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>Data Terverifikasi</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-teal-400" />
                  <span>1000+ Kontributor Aktif</span>
                </div>
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-cyan-400" />
                  <span>Update Real-time</span>
                </div>
              </div>
            </motion.div>

            {/* Right: Live Activity Widget */}
            <motion.div
              className="hidden lg:block"
              initial={{ opacity: 0, x: 60 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <LiveStreamWidget />
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
