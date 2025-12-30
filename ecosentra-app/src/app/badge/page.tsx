'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent } from '@/components/ui/Card'
import { Award, Star, Trophy, TreePine, FileText, BookOpen, Users, Flame, Loader2, Lock } from 'lucide-react'

interface Badge {
    id: number
    code: string
    name: string
    description: string
    category: string
    tier: string
    pointsReward: number
    iconUrl?: string
    earnedAt?: string
}

interface PointsData {
    totalPoints: number
    level: number
    streak: number
}

export default function BadgePage() {
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([])
    const [allBadges, setAllBadges] = useState<Badge[]>([])
    const [points, setPoints] = useState<PointsData | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchData() {
            try {
                // For demo, use userId 1
                const res = await fetch('/api/points?userId=1')
                const data = await res.json()
                setEarnedBadges(data.earnedBadges || [])
                setAllBadges(data.allBadges || [])
                setPoints(data.points)
            } catch (error) {
                console.error('Failed to fetch:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const getTierStyle = (tier: string) => {
        switch (tier) {
            case 'gold': return 'from-yellow-400 to-amber-500'
            case 'silver': return 'from-gray-300 to-gray-400'
            case 'bronze': return 'from-amber-600 to-orange-600'
            default: return 'from-slate-400 to-slate-500'
        }
    }

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'tree': return TreePine
            case 'report': return FileText
            case 'education': return BookOpen
            case 'community': return Users
            default: return Star
        }
    }

    const getLevelTitle = (level: number) => {
        if (level >= 10) return 'Eco Legend'
        if (level >= 7) return 'Eco Master'
        if (level >= 5) return 'Eco Champion'
        if (level >= 3) return 'Eco Warrior'
        return 'Eco Starter'
    }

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

    const earnedCodes = new Set(earnedBadges.map(b => b.code))

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-purple-50/30 to-indigo-50/30">
            <Navbar />

            {/* Green Header Section */}
            <div className="relative pt-16 pb-8 overflow-hidden">
                <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #047857 0%, #0d9488 50%, #059669 100%)' }} />
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl" />
                </div>
                <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm mb-4 shadow-lg border border-white/20">
                        <Award className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-white">EcoPoints & Badge</h1>
                    <p className="text-emerald-100">Kumpulkan poin dan raih pencapaian lingkungan!</p>
                </div>
            </div>

            <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Points Summary */}
                <div className="grid sm:grid-cols-3 gap-4 mb-8">
                    <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0 shadow-xl">
                        <CardContent className="p-6 text-center">
                            <Star className="w-10 h-10 text-emerald-200 mx-auto mb-2" />
                            <p className="text-emerald-100 text-sm">Total Poin</p>
                            <p className="text-4xl font-bold">{points?.totalPoints || 0}</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white border-0 shadow-xl">
                        <CardContent className="p-6 text-center">
                            <Trophy className="w-10 h-10 text-purple-200 mx-auto mb-2" />
                            <p className="text-purple-100 text-sm">Level {points?.level || 1}</p>
                            <p className="text-xl font-bold">{getLevelTitle(points?.level || 1)}</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-orange-500 to-red-500 text-white border-0 shadow-xl">
                        <CardContent className="p-6 text-center">
                            <Flame className="w-10 h-10 text-orange-200 mx-auto mb-2" />
                            <p className="text-orange-100 text-sm">Streak</p>
                            <p className="text-4xl font-bold">{points?.streak || 0} <span className="text-lg font-normal">hari</span></p>
                        </CardContent>
                    </Card>
                </div>

                {/* Earned Badges */}
                {earnedBadges.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                            <Award className="w-5 h-5 text-purple-600" />
                            Badge Anda ({earnedBadges.length})
                        </h2>
                        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {earnedBadges.map((badge) => {
                                const CategoryIcon = getCategoryIcon(badge.category)
                                return (
                                    <div
                                        key={badge.code}
                                        className="p-4 rounded-xl bg-white border border-purple-200 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all"
                                    >
                                        <div className={`w-16 h-16 mx-auto rounded-full bg-gradient-to-br ${getTierStyle(badge.tier)} p-1 mb-3`}>
                                            <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                                                <CategoryIcon className={`w-8 h-8 ${badge.tier === 'gold' ? 'text-amber-500' : badge.tier === 'silver' ? 'text-gray-400' : 'text-orange-600'}`} />
                                            </div>
                                        </div>
                                        <h3 className="font-bold text-center text-slate-900">{badge.name}</h3>
                                        <p className="text-xs text-center text-slate-500 mt-1">{badge.description}</p>
                                        <div className="mt-3 text-center">
                                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${getTierStyle(badge.tier)} text-white`}>
                                                +{badge.pointsReward} pts
                                            </span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* All Badges */}
                <div>
                    <h2 className="text-xl font-bold text-slate-900 mb-4">Semua Badge</h2>
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {allBadges.map((badge) => {
                            const isEarned = earnedCodes.has(badge.code)
                            const CategoryIcon = getCategoryIcon(badge.category)
                            return (
                                <div
                                    key={badge.code}
                                    className={`p-4 rounded-xl border transition-all ${isEarned ? 'bg-white border-purple-200 shadow-lg' : 'bg-slate-100 border-slate-200 opacity-60'}`}
                                >
                                    <div className={`w-16 h-16 mx-auto rounded-full ${isEarned ? `bg-gradient-to-br ${getTierStyle(badge.tier)}` : 'bg-slate-300'} p-1 mb-3 relative`}>
                                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                                            {isEarned ? (
                                                <CategoryIcon className={`w-8 h-8 ${badge.tier === 'gold' ? 'text-amber-500' : badge.tier === 'silver' ? 'text-gray-400' : 'text-orange-600'}`} />
                                            ) : (
                                                <Lock className="w-6 h-6 text-slate-400" />
                                            )}
                                        </div>
                                    </div>
                                    <h3 className={`font-bold text-center ${isEarned ? 'text-slate-900' : 'text-slate-500'}`}>{badge.name}</h3>
                                    <p className="text-xs text-center text-slate-500 mt-1">{badge.description}</p>
                                    <div className="mt-3 text-center">
                                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${isEarned ? `bg-gradient-to-r ${getTierStyle(badge.tier)} text-white` : 'bg-slate-200 text-slate-500'}`}>
                                            {isEarned ? '✓ Unlocked' : `+${badge.pointsReward} pts`}
                                        </span>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    )
}
