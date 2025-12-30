import clsx from 'clsx'

interface BadgeProps {
    children: React.ReactNode
    variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
    size?: 'sm' | 'md'
    className?: string
}

export function Badge({ children, variant = 'default', size = 'md', className }: BadgeProps) {
    return (
        <span
            className={clsx(
                'inline-flex items-center font-medium rounded-full',
                {
                    'bg-slate-100 text-slate-700': variant === 'default',
                    'bg-emerald-100 text-emerald-700': variant === 'success',
                    'bg-amber-100 text-amber-700': variant === 'warning',
                    'bg-red-100 text-red-700': variant === 'danger',
                    'bg-blue-100 text-blue-700': variant === 'info',
                },
                {
                    'px-2 py-0.5 text-xs': size === 'sm',
                    'px-2.5 py-1 text-sm': size === 'md',
                },
                className
            )}
        >
            {children}
        </span>
    )
}

export function RiskBadge({ level }: { level: string }) {
    const variants: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
        low: 'success',
        medium: 'warning',
        high: 'danger',
        critical: 'danger',
    }

    const labels: Record<string, string> = {
        low: 'Rendah',
        medium: 'Sedang',
        high: 'Tinggi',
        critical: 'Kritis',
    }

    return (
        <Badge variant={variants[level] || 'default'}>
            {labels[level] || level}
        </Badge>
    )
}

export function StatusBadge({ status }: { status: string }) {
    const variants: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
        pending: 'warning',
        approved: 'success',
        rejected: 'danger',
    }

    const labels: Record<string, string> = {
        pending: 'Menunggu',
        approved: 'Disetujui',
        rejected: 'Ditolak',
    }

    return (
        <Badge variant={variants[status] || 'default'}>
            {labels[status] || status}
        </Badge>
    )
}
