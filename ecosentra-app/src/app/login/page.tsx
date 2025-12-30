'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Leaf, Loader2, AlertCircle, Lock } from 'lucide-react'
import Link from 'next/link'

export default function LoginPage() {
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const result = await signIn('credentials', {
                email,
                password,
                redirect: false,
            })

            if (result?.error) {
                setError('Email atau password salah')
            } else {
                router.push('/admin')
                router.refresh()
            }
        } catch {
            setError('Terjadi kesalahan, silakan coba lagi')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 p-4">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="flex items-center justify-center mb-8">
                    <div className="h-24 flex items-center justify-center">
                        <img
                            src="/logo.png"
                            alt="EcoSentra Logo"
                            className="h-full w-auto object-contain"
                        />
                    </div>
                </div>

                <Card variant="elevated">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Lock className="w-5 h-5 text-slate-600" />
                            <h1 className="text-xl font-semibold">Login Admin</h1>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">
                            Masuk untuk mengakses panel administrasi
                        </p>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Input
                                id="email"
                                type="email"
                                label="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@ecosentra.id"
                                required
                            />

                            <Input
                                id="password"
                                type="password"
                                label="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                            />

                            {error && (
                                <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">
                                    <AlertCircle className="w-4 h-4" />
                                    {error}
                                </div>
                            )}

                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Memproses...
                                    </>
                                ) : (
                                    'Masuk'
                                )}
                            </Button>
                        </form>

                        <div className="mt-6 pt-6 border-t border-slate-100 text-center">
                            <Link
                                href="/"
                                className="text-sm text-emerald-600 hover:text-emerald-700"
                            >
                                ← Kembali ke Beranda
                            </Link>
                        </div>
                    </CardContent>
                </Card>

                <p className="text-center text-white/60 text-sm mt-6">
                    Hanya untuk administrator yang berwenang
                </p>
            </div>
        </div>
    )
}
