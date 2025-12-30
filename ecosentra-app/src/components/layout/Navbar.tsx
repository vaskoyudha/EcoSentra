'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
    Leaf, Home, Map as MapIcon, MapPin, FileText, Database, Lightbulb, Settings, LogOut, LogIn,
    ChevronDown, Heart, Bell, Droplets, Building2, TreePine, Brain, Siren, Users, ClipboardCheck,
    Biohazard, BookOpen, Award, UsersRound, BarChart3
} from 'lucide-react'
import clsx from 'clsx'
import { useEffect, useState } from 'react'

// Navigation structure with categories
const navCategories = [
    {
        label: 'Monitor',
        icon: BarChart3,
        items: [
            { label: 'Dashboard', href: '/dashboard', icon: Home },
            { label: 'Peta Risiko', href: '/peta', icon: MapPin },
            { label: 'Alert Udara', href: '/alert', icon: Bell },
            { label: 'Kualitas Air', href: '/air', icon: Droplets },
            { label: 'Stress Index', href: '/stress', icon: Brain },
        ]
    },
    {
        label: 'Zona',
        icon: Building2,
        items: [
            { label: 'Zona Sehat', href: '/zona', icon: Home },
            { label: 'Ruang Hijau', href: '/rth', icon: TreePine },
            { label: 'Kelompok Rentan', href: '/rentan', icon: Users },
            { label: 'Kepatuhan', href: '/kepatuhan', icon: ClipboardCheck },
        ]
    },
    {
        label: 'Aksi Hijau',
        icon: TreePine,
        items: [
            { label: 'Peta Aksi', href: '/aksi-hijau', icon: MapPin },
            { label: 'EcoTree', href: '/pohon', icon: TreePine },
            { label: 'Leaderboard', href: '/leaderboard', icon: Award },
            { label: 'Badge & Poin', href: '/badge', icon: Award },
            { label: 'Komunitas', href: '/komunitas', icon: Users },
        ]
    },
    {
        label: 'Belajar',
        icon: BookOpen,
        items: [
            { label: 'EcoLearn', href: '/belajar', icon: BookOpen },
            { label: 'Kesehatan', href: '/kesehatan', icon: Heart },
            { label: 'Darurat', href: '/darurat', icon: Siren },
        ]
    }
]

const quickLinks = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Lapor', href: '/lapor', icon: FileText },
    { label: 'Insight AI', href: '/insight', icon: Lightbulb },
]

export function Navbar() {
    const pathname = usePathname()
    const { data: session, status } = useSession()
    const isAdmin = session?.user?.role === 'admin'
    const [isScrolled, setIsScrolled] = useState(false)
    const [openDropdown, setOpenDropdown] = useState<string | null>(null)

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50)
        }

        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClick = () => setOpenDropdown(null)
        if (openDropdown) {
            document.addEventListener('click', handleClick)
            return () => document.removeEventListener('click', handleClick)
        }
    }, [openDropdown])

    const NavContent = () => (
        <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center group">
                <div className="relative h-16 flex items-center justify-center group-hover:scale-105 transition-all duration-300">
                    <img
                        src="/logo.png"
                        alt="EcoSentra Logo"
                        className="h-full w-auto object-contain"
                    />
                </div>
            </Link>

            {/* Navigation */}
            <div className="flex items-center gap-1">
                {/* Quick Links */}
                <div className="hidden md:flex items-center gap-1">
                    {quickLinks.map((item) => {
                        const Icon = item.icon
                        const isActive = pathname === item.href
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={clsx(
                                    'relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300 group overflow-hidden',
                                    isActive ? 'text-white' : 'text-slate-700 hover:text-emerald-700'
                                )}
                            >
                                {isActive && (
                                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500 shadow-md shadow-emerald-500/30" />
                                )}
                                {!isActive && (
                                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-50 to-teal-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                )}
                                <Icon className="w-4 h-4 relative z-10" />
                                <span className="relative z-10">{item.label}</span>
                            </Link>
                        )
                    })}
                </div>

                {/* Dropdown Categories */}
                <div className="hidden lg:flex items-center gap-1">
                    {navCategories.map((category) => {
                        const CategoryIcon = category.icon
                        const isOpen = openDropdown === category.label
                        const hasActiveItem = category.items.some(item => pathname === item.href)

                        return (
                            <div key={category.label} className="relative">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        setOpenDropdown(isOpen ? null : category.label)
                                    }}
                                    className={clsx(
                                        'flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300',
                                        hasActiveItem ? 'text-emerald-700 bg-emerald-50' : 'text-slate-700 hover:text-emerald-700 hover:bg-emerald-50'
                                    )}
                                >
                                    <CategoryIcon className="w-4 h-4" />
                                    <span>{category.label}</span>
                                    <ChevronDown className={clsx('w-3 h-3 transition-transform', isOpen && 'rotate-180')} />
                                </button>

                                {/* Dropdown Menu */}
                                {isOpen && (
                                    <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                        {category.items.map((item) => {
                                            const ItemIcon = item.icon
                                            const isActive = pathname === item.href
                                            return (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    className={clsx(
                                                        'flex items-center gap-3 px-4 py-3 text-sm transition-colors',
                                                        isActive
                                                            ? 'bg-emerald-50 text-emerald-700 font-medium'
                                                            : 'text-slate-700 hover:bg-slate-50'
                                                    )}
                                                >
                                                    <ItemIcon className="w-4 h-4" />
                                                    {item.label}
                                                </Link>
                                            )
                                        })}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>

                {isAdmin && (
                    <Link
                        href="/admin"
                        className={clsx(
                            'relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300 group overflow-hidden',
                            pathname === '/admin' ? 'text-white' : 'text-slate-700 hover:text-emerald-700'
                        )}
                    >
                        {pathname === '/admin' && (
                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500 shadow-md shadow-emerald-500/30" />
                        )}
                        {pathname !== '/admin' && (
                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-50 to-teal-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        )}
                        <Settings className="w-4 h-4 relative z-10 transition-transform duration-300 group-hover:rotate-90" />
                        <span className="relative z-10">Admin</span>
                    </Link>
                )}

                {status === 'loading' ? null : session ? (
                    <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:text-rose-700 transition-all duration-300 group overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-rose-50 to-red-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <LogOut className="w-4 h-4 relative z-10 group-hover:-translate-x-1 transition-transform duration-300" />
                        <span className="relative z-10">Logout</span>
                    </button>
                ) : (
                    <Link
                        href="/login"
                        className="relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-md shadow-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/40 hover:scale-105 transition-all duration-300 group overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <LogIn className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform duration-300" />
                        <span className="relative z-10">Login</span>
                    </Link>
                )}
            </div>
        </div>
    )

    return (
        <>
            {/* Full-width Navbar (visible when not scrolled) */}
            <nav
                className={clsx(
                    'fixed top-0 left-0 right-0 z-50 transition-opacity duration-300',
                    isScrolled ? 'opacity-0 pointer-events-none' : 'opacity-100'
                )}
            >
                <div
                    className="px-4 sm:px-6 lg:px-8 bg-white/80 backdrop-blur-xl border-b border-white/50 shadow-sm"
                >
                    <NavContent />
                </div>
            </nav>

            {/* Floating Navbar (visible when scrolled) */}
            <nav
                className={clsx(
                    'fixed top-4 left-1/2 -translate-x-1/2 w-[95%] max-w-7xl z-50 transition-all duration-300',
                    isScrolled ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'
                )}
            >
                <div
                    className="px-4 sm:px-6 lg:px-8 glass-premium rounded-2xl shadow-2xl shadow-emerald-500/10 border border-white/30"
                    style={{
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(167,243,208,0.4) 25%, rgba(103,232,249,0.3) 50%, rgba(167,243,208,0.4) 75%, rgba(255,255,255,0.95) 100%)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255,255,255,0.5)'
                    }}
                >
                    <NavContent />
                </div>
            </nav>
        </>
    )
}
