'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Trophy, Medal, Crown, Star, Flame, TreePine, Loader2, TrendingUp } from 'lucide-react'

interface Ranking {
    rank: number
    userId: number
    name: string
    points?: number
    level?: number
    streak?: number
    treeCount?: number
    totalCO2?: string
}

export default function LeaderboardPage() {
    const [pointsRankings, setPointsRankings] = useState<Ranking[]>([])
    const [treeRankings, setTreeRankings] = useState<Ranking[]>([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState<'points' | 'trees'>('points')

    useEffect(() => {
        async function fetchData() {
            try {
                const [pointsRes, treesRes] = await Promise.all([
                    fetch('/api/leaderboard?type=points'),
                    fetch('/api/leaderboard?type=trees')
                ])
                const pointsData = await pointsRes.json()
                const treesData = await treesRes.json()
                setPointsRankings(pointsData.rankings || [])
                setTreeRankings(treesData.rankings || [])
            } catch (error) {
                console.error('Failed to fetch:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const getRankStyle = (rank: number) => {
        switch (rank) {
            case 1: return 'bg-gradient-to-r from-yellow-400 to-amber-500 text-white'
            case 2: return 'bg-gradient-to-r from-gray-300 to-gray-400 text-slate-700'
            case 3: return 'bg-gradient-to-r from-amber-600 to-orange-600 text-white'
            default: return 'bg-slate-100 text-slate-700'
        }
    }

    const getRankIcon = (rank: number) => {
        switch (rank) {
            case 1: return <Crown className="w-6 h-6 text-yellow-300" />
            case 2: return <Medal className="w-6 h-6 text-gray-100" />
            case 3: return <Medal className="w-6 h-6 text-orange-200" />
            default: return null
        }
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

    const rankings = activeTab === 'points' ? pointsRankings : treeRankings

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-amber-50/30 to-yellow-50/30">
            <Navbar />

            {/* Green Header Section */}
            <div className="relative pt-16 pb-8 overflow-hidden">
                <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #047857 0%, #0d9488 50%, #059669 100%)' }} />
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl" />
                </div>
                <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm mb-4 shadow-lg border border-white/20">
                        <Trophy className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-white">Green Leaderboard</h1>
                    <p className="text-emerald-100">Siapa jagoan lingkungan minggu ini?</p>
                </div>
            </div>

            <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

                {/* Tabs */}
                <div className="flex justify-center gap-2 mb-8">
                    <button
                        onClick={() => setActiveTab('points')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${activeTab === 'points' ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-white shadow-lg' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                    >
                        <Star className="w-5 h-5" />
                        EcoPoints
                    </button>
                    <button
                        onClick={() => setActiveTab('trees')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${activeTab === 'trees' ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                    >
                        <TreePine className="w-5 h-5" />
                        Pohon
                    </button>
                </div>

                {/* Top 3 Podium */}
                {rankings.length >= 3 && (
                    <div className="flex justify-center items-end gap-4 mb-8">
                        {/* 2nd Place */}
                        <div className="text-center">
                            <div className="w-20 h-20 mx-auto mb-2 rounded-full bg-gradient-to-br from-gray-200 to-gray-400 flex items-center justify-center shadow-lg">
                                <span className="text-2xl font-bold text-white">2</span>
                            </div>
                            <p className="font-semibold text-slate-900 truncate max-w-[80px]">{rankings[1]?.name}</p>
                            <p className="text-sm text-slate-500">
                                {activeTab === 'points' ? `${rankings[1]?.points} pts` : `${rankings[1]?.treeCount} 🌳`}
                            </p>
                            <div className="h-16 w-20 bg-gradient-to-t from-gray-300 to-gray-200 rounded-t-lg mt-2" />
                        </div>

                        {/* 1st Place */}
                        <div className="text-center -mt-8">
                            <Crown className="w-8 h-8 text-yellow-500 mx-auto mb-1 animate-bounce" />
                            <div className="w-24 h-24 mx-auto mb-2 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-xl ring-4 ring-yellow-200">
                                <span className="text-3xl font-bold text-white">1</span>
                            </div>
                            <p className="font-bold text-lg text-slate-900 truncate max-w-[100px]">{rankings[0]?.name}</p>
                            <p className="text-sm text-amber-600 font-medium">
                                {activeTab === 'points' ? `${rankings[0]?.points} pts` : `${rankings[0]?.treeCount} 🌳`}
                            </p>
                            <div className="h-24 w-24 bg-gradient-to-t from-amber-400 to-yellow-300 rounded-t-lg mt-2" />
                        </div>

                        {/* 3rd Place */}
                        <div className="text-center">
                            <div className="w-20 h-20 mx-auto mb-2 rounded-full bg-gradient-to-br from-amber-600 to-orange-600 flex items-center justify-center shadow-lg">
                                <span className="text-2xl font-bold text-white">3</span>
                            </div>
                            <p className="font-semibold text-slate-900 truncate max-w-[80px]">{rankings[2]?.name}</p>
                            <p className="text-sm text-slate-500">
                                {activeTab === 'points' ? `${rankings[2]?.points} pts` : `${rankings[2]?.treeCount} 🌳`}
                            </p>
                            <div className="h-12 w-20 bg-gradient-to-t from-orange-400 to-amber-300 rounded-t-lg mt-2" />
                        </div>
                    </div>
                )}

                {/* Rankings List */}
                <Card>
                    <CardHeader>
                        <h2 className="text-lg font-semibold">Peringkat Lengkap</h2>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {rankings.map((entry) => (
                                <div
                                    key={entry.userId}
                                    className={`flex items-center gap-4 p-4 rounded-xl transition-all hover:scale-[1.02] ${entry.rank <= 3 ? getRankStyle(entry.rank) : 'bg-slate-50 hover:bg-slate-100'}`}
                                >
                                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white/20 font-bold">
                                        {getRankIcon(entry.rank) || entry.rank}
                                    </div>
                                    <div className="flex-1">
                                        <p className={`font-semibold ${entry.rank <= 3 ? '' : 'text-slate-900'}`}>{entry.name}</p>
                                        {activeTab === 'points' && entry.streak && entry.streak > 0 && (
                                            <p className="text-xs flex items-center gap-1 opacity-80">
                                                <Flame className="w-3 h-3 text-orange-400" />
                                                {entry.streak} hari streak
                                            </p>
                                        )}
                                    </div>
                                    <div className="text-right">
                                        <p className={`font-bold text-lg ${entry.rank <= 3 ? '' : 'text-slate-900'}`}>
                                            {activeTab === 'points' ? entry.points : entry.treeCount}
                                        </p>
                                        <p className="text-xs opacity-70">
                                            {activeTab === 'points' ? 'poin' : 'pohon'}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </main>

            <Footer />
        </div>
    )
}
