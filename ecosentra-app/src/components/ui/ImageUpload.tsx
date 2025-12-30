'use client'

import { useState, useRef, DragEvent, ChangeEvent } from 'react'
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react'

interface ImageUploadProps {
    onUploadComplete: (photoUrl: string) => void
    onUploadError: (error: string) => void
    disabled?: boolean
}

export function ImageUpload({ onUploadComplete, onUploadError, disabled }: ImageUploadProps) {
    const [preview, setPreview] = useState<string | null>(null)
    const [uploading, setUploading] = useState(false)
    const [isDragOver, setIsDragOver] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFile = async (file: File) => {
        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
        if (!allowedTypes.includes(file.type)) {
            onUploadError('Gunakan format JPG, PNG, atau WebP')
            return
        }

        // Validate file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            onUploadError('Ukuran file maksimal 5MB')
            return
        }

        // Show preview
        const reader = new FileReader()
        reader.onload = (e) => {
            setPreview(e.target?.result as string)
        }
        reader.readAsDataURL(file)

        // Upload file
        setUploading(true)
        try {
            const formData = new FormData()
            formData.append('file', file)

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Gagal mengunggah')
            }

            onUploadComplete(data.photoUrl)
        } catch (error) {
            onUploadError(error instanceof Error ? error.message : 'Gagal mengunggah')
            setPreview(null)
        } finally {
            setUploading(false)
        }
    }

    const handleDragOver = (e: DragEvent) => {
        e.preventDefault()
        setIsDragOver(true)
    }

    const handleDragLeave = (e: DragEvent) => {
        e.preventDefault()
        setIsDragOver(false)
    }

    const handleDrop = (e: DragEvent) => {
        e.preventDefault()
        setIsDragOver(false)

        const file = e.dataTransfer.files[0]
        if (file) {
            handleFile(file)
        }
    }

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            handleFile(file)
        }
    }

    const handleRemove = () => {
        setPreview(null)
        onUploadComplete('')
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const handleClick = () => {
        if (!disabled && !uploading) {
            fileInputRef.current?.click()
        }
    }

    if (preview) {
        return (
            <div className="relative">
                <div className="relative rounded-lg overflow-hidden border border-slate-200">
                    <img
                        src={preview}
                        alt="Preview"
                        className="w-full h-48 object-cover"
                    />
                    {uploading && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <Loader2 className="w-8 h-8 text-white animate-spin" />
                        </div>
                    )}
                </div>
                {!uploading && (
                    <button
                        type="button"
                        onClick={handleRemove}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>
        )
    }

    return (
        <div
            onClick={handleClick}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
                border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
                ${isDragOver
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
        >
            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleInputChange}
                className="hidden"
                disabled={disabled}
            />
            <div className="flex flex-col items-center gap-2">
                {isDragOver ? (
                    <ImageIcon className="w-10 h-10 text-emerald-500" />
                ) : (
                    <Upload className="w-10 h-10 text-slate-400" />
                )}
                <div className="text-sm text-slate-600">
                    <span className="font-medium text-emerald-600">Klik untuk unggah</span>
                    {' '}atau drag & drop
                </div>
                <p className="text-xs text-slate-500">
                    JPG, PNG, WebP (Maks. 5MB)
                </p>
            </div>
        </div>
    )
}
