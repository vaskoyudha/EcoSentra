'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent } from '@/components/ui/Card'
import { BookOpen, Clock, Award, Play, CheckCircle, Loader2, GraduationCap } from 'lucide-react'

interface Module {
    id: number
    slug: string
    title: string
    description: string
    category: string
    difficulty: string
    duration: number
    pointsReward: number
    userProgress: number
    isCompleted: boolean
}

export default function BelajarPage() {
    const [modules, setModules] = useState<Module[]>([])
    const [categories, setCategories] = useState<string[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedCategory, setSelectedCategory] = useState('')

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch('/api/modules')
                const data = await res.json()
                setModules(data.modules || [])
                setCategories(data.categories || [])
            } catch (error) {
                console.error('Failed to fetch:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const getDifficultyStyle = (difficulty: string) => {
        switch (difficulty) {
            case 'beginner': return { bg: 'bg-green-100', text: 'text-green-700', label: 'Pemula' }
            case 'intermediate': return { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Menengah' }
            default: return { bg: 'bg-red-100', text: 'text-red-700', label: 'Lanjutan' }
        }
    }

    const getCategoryLabel = (cat: string) => {
        const labels: Record<string, string> = {
            'udara': '💨 Kualitas Udara',
            'sampah': '🗑️ Pengelolaan Sampah',
            'air': '💧 Konservasi Air',
            'iklim': '🌡️ Perubahan Iklim',
            'perilaku': '♻️ Gaya Hidup'
        }
        return labels[cat] || cat
    }

    const filteredModules = selectedCategory
        ? modules.filter(m => m.category === selectedCategory)
        : modules

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col">
                <Navbar />
                <div className="flex-1 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30">
            <Navbar />

            {/* Green Header Section */}
            <div className="relative pt-16 pb-8 overflow-hidden">
                <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #047857 0%, #0d9488 50%, #059669 100%)' }} />
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl" />
                </div>
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm mb-4 shadow-lg border border-white/20">
                        <GraduationCap className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-white">EcoLearn</h1>
                    <p className="text-emerald-100">Pelajari cara menjaga lingkungan, dapatkan poin!</p>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Progress Summary */}
                <div className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-xl">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <BookOpen className="w-12 h-12 text-blue-200" />
                            <div>
                                <p className="text-blue-100 text-sm">Progress Belajar</p>
                                <p className="text-2xl font-bold">
                                    {modules.filter(m => m.isCompleted).length} / {modules.length} Modul Selesai
                                </p>
                            </div>
                        </div>
                        <div className="w-full md:w-64">
                            <div className="w-full h-3 bg-white/20 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-white rounded-full transition-all"
                                    style={{ width: `${(modules.filter(m => m.isCompleted).length / modules.length) * 100 || 0}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap gap-2 mb-6">
                    <button
                        onClick={() => setSelectedCategory('')}
                        className={`px-4 py-2 rounded-xl font-medium transition-all ${!selectedCategory ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                    >
                        Semua
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-4 py-2 rounded-xl font-medium transition-all ${selectedCategory === cat ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                        >
                            {getCategoryLabel(cat)}
                        </button>
                    ))}
                </div>

                {/* Module Grid */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredModules.map((module) => {
                        const diffStyle = getDifficultyStyle(module.difficulty)
                        return (
                            <Card
                                key={module.id}
                                className={`overflow-hidden group hover:-translate-y-2 transition-all duration-300 cursor-pointer ${module.isCompleted ? 'ring-2 ring-emerald-500' : ''}`}
                            >
                                {/* Thumbnail */}
                                <div className="h-32 bg-gradient-to-br from-indigo-500 to-purple-600 relative overflow-hidden">
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <BookOpen className="w-16 h-16 text-white/30" />
                                    </div>
                                    {module.isCompleted && (
                                        <div className="absolute top-2 right-2 w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
                                            <CheckCircle className="w-5 h-5 text-white" />
                                        </div>
                                    )}
                                    <div className="absolute bottom-2 left-2 flex items-center gap-2">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${diffStyle.bg} ${diffStyle.text}`}>
                                            {diffStyle.label}
                                        </span>
                                    </div>
                                </div>

                                <CardContent className="p-4">
                                    <h3 className="font-bold text-lg text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">
                                        {module.title}
                                    </h3>
                                    <p className="text-sm text-slate-500 mb-4 line-clamp-2">{module.description}</p>

                                    {/* Progress Bar */}
                                    {module.userProgress > 0 && !module.isCompleted && (
                                        <div className="mb-4">
                                            <div className="flex justify-between text-xs text-slate-500 mb-1">
                                                <span>Progress</span>
                                                <span>{module.userProgress}%</span>
                                            </div>
                                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-indigo-500 rounded-full"
                                                    style={{ width: `${module.userProgress}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3 text-xs text-slate-500">
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {module.duration} mnt
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Award className="w-3 h-3" />
                                                +{module.pointsReward} pts
                                            </span>
                                        </div>
                                        <button className="flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-100 text-indigo-700 text-sm font-medium hover:bg-indigo-200 transition-colors">
                                            <Play className="w-4 h-4" />
                                            {module.isCompleted ? 'Ulang' : module.userProgress > 0 ? 'Lanjut' : 'Mulai'}
                                        </button>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </main>

            <Footer />
        </div>
    )
}
