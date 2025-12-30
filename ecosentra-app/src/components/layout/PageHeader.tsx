'use client'

import { ReactNode } from 'react'
import { LucideIcon } from 'lucide-react'

interface PageHeaderProps {
    icon?: LucideIcon
    title: string
    description?: string
    children?: ReactNode
}

export function PageHeader({ icon: Icon, title, description, children }: PageHeaderProps) {
    return (
        <div className="relative -mx-4 sm:-mx-6 lg:-mx-8 -mt-24 pt-24 pb-8 px-4 sm:px-6 lg:px-8 mb-8 overflow-hidden">
            {/* Green Gradient Background */}
            <div
                className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-700"
                style={{
                    background: 'linear-gradient(135deg, #047857 0%, #0d9488 50%, #059669 100%)'
                }}
            />

            {/* Decorative Elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-emerald-500/10 to-transparent rounded-full blur-3xl" />
            </div>

            {/* Content */}
            <div className="relative z-10">
                <div className="flex items-center gap-4 flex-wrap">
                    {Icon && (
                        <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/20">
                            <Icon className="w-7 h-7 text-white" />
                        </div>
                    )}
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-bold text-white">{title}</h1>
                        {description && (
                            <p className="text-emerald-100 mt-1">{description}</p>
                        )}
                    </div>
                </div>
                {children && (
                    <div className="mt-4">
                        {children}
                    </div>
                )}
            </div>
        </div>
    )
}
