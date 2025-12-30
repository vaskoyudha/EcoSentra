import Link from 'next/link'
import Image from 'next/image'
import { Github, Mail } from 'lucide-react'

export function Footer() {
    return (
        <footer className="bg-slate-900 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand */}
                    <div className="col-span-1 md:col-span-2">
                        <div className="flex items-center gap-2 mb-4">
                            <Image
                                src="/Logo.png"
                                alt="EcoSentra Logo"
                                width={150}
                                height={50}
                                className="h-10 w-auto object-contain"
                            />
                        </div>
                        <p className="text-slate-400 max-w-md">
                            Platform data lingkungan terpadu untuk mendukung keputusan berbasis bukti
                            dan partisipasi masyarakat dalam menjaga kelestarian lingkungan.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="font-semibold mb-4">Navigasi</h3>
                        <ul className="space-y-2">
                            <li>
                                <Link href="/dashboard" className="text-slate-400 hover:text-white transition-colors">
                                    Dashboard
                                </Link>
                            </li>
                            <li>
                                <Link href="/peta" className="text-slate-400 hover:text-white transition-colors">
                                    Peta
                                </Link>
                            </li>
                            <li>
                                <Link href="/lapor" className="text-slate-400 hover:text-white transition-colors">
                                    Lapor Masalah
                                </Link>
                            </li>
                            <li>
                                <Link href="/data" className="text-slate-400 hover:text-white transition-colors">
                                    Data Terbuka
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="font-semibold mb-4">Kontak</h3>
                        <ul className="space-y-2">
                            <li>
                                <a
                                    href="mailto:info@ecosentra.id"
                                    className="text-slate-400 hover:text-white transition-colors flex items-center gap-2"
                                >
                                    <Mail className="w-4 h-4" />
                                    info@ecosentra.id
                                </a>
                            </li>
                            <li>
                                <a
                                    href="https://github.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-slate-400 hover:text-white transition-colors flex items-center gap-2"
                                >
                                    <Github className="w-4 h-4" />
                                    GitHub
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-8 pt-8 border-t border-slate-800 text-center text-slate-400 text-sm">
                    <p>© 2024 EcoSentra. Data lingkungan terbuka untuk Indonesia yang lebih hijau.</p>
                </div>
            </div>
        </footer >
    )
}
