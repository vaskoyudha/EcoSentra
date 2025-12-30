import clsx from 'clsx'
import { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string
    error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, id, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-2">
                        {label}
                    </label>
                )}
                <input
                    ref={ref}
                    id={id}
                    className={clsx(
                        'w-full px-4 py-2.5 border rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent focus:shadow-lg focus:shadow-emerald-500/20 hover:border-emerald-300 bg-white text-slate-900 placeholder:text-slate-400',
                        error ? 'border-red-500' : 'border-slate-300',
                        className
                    )}
                    {...props}
                />
                {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
            </div>
        )
    }
)

Input.displayName = 'Input'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label?: string
    error?: string
    options: { value: string; label: string }[]
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
    ({ className, label, error, id, options, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-2">
                        {label}
                    </label>
                )}
                <select
                    ref={ref}
                    id={id}
                    className={clsx(
                        'w-full px-4 py-2.5 border rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent focus:shadow-lg focus:shadow-emerald-500/20 hover:border-emerald-300 bg-white text-slate-900',
                        error ? 'border-red-500' : 'border-slate-300',
                        className
                    )}
                    {...props}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
            </div>
        )
    }
)

Select.displayName = 'Select'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string
    error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className, label, error, id, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-2">
                        {label}
                    </label>
                )}
                <textarea
                    ref={ref}
                    id={id}
                    className={clsx(
                        'w-full px-4 py-2.5 border rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent focus:shadow-lg focus:shadow-emerald-500/20 hover:border-emerald-300 resize-none bg-white text-slate-900 placeholder:text-slate-400',
                        error ? 'border-red-500' : 'border-slate-300',
                        className
                    )}
                    {...props}
                />
                {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
            </div>
        )
    }
)

Textarea.displayName = 'Textarea'
