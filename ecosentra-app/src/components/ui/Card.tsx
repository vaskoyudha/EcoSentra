import clsx from 'clsx'
import { HTMLAttributes, forwardRef } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'elevated' | 'bordered'
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
    ({ className, variant = 'default', children, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={clsx(
                    'bg-white rounded-xl',
                    {
                        'shadow-sm': variant === 'default',
                        'shadow-lg': variant === 'elevated',
                        'border border-slate-200': variant === 'bordered',
                    },
                    className
                )}
                {...props}
            >
                {children}
            </div>
        )
    }
)

Card.displayName = 'Card'

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className, children, ...props }, ref) => (
        <div ref={ref} className={clsx('px-6 py-4 border-b border-slate-100', className)} {...props}>
            {children}
        </div>
    )
)

CardHeader.displayName = 'CardHeader'

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className, children, ...props }, ref) => (
        <div ref={ref} className={clsx('px-6 py-4', className)} {...props}>
            {children}
        </div>
    )
)

CardContent.displayName = 'CardContent'

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className, children, ...props }, ref) => (
        <div ref={ref} className={clsx('px-6 py-4 border-t border-slate-100', className)} {...props}>
            {children}
        </div>
    )
)

CardFooter.displayName = 'CardFooter'
