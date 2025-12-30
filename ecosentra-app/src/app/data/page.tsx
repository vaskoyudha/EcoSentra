'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Input'
import { RiskBadge } from '@/components/ui/Badge'
import {
    Download,
    Loader2,
    Table as TableIcon,
    ChevronLeft,
    ChevronRight
} from 'lucide-react'

interface DataRow {
    [key: string]: string | number
}

const dataTypes = [
    { value: 'fused', label: 'Indeks Lingkungan Terpadu' },
    { value: 'air', label: 'Kualitas Udara' },
    { value: 'waste', label: 'Data Sampah' },
    { value: 'reports', label: 'Laporan Warga (Terverifikasi)' },
]

export default function DataPage() {
    const [dataType, setDataType] = useState('fused')
    const [data, setData] = useState<DataRow[]>([])
    const [headers, setHeaders] = useState<string[]>([])
    const [loading, setLoading] = useState(true)
    const [page, setPage] = useState(1)
    const perPage = 20

    useEffect(() => {
        async function fetchData() {
            setLoading(true)
            try {
                const res = await fetch(`/api/data/export?type=${dataType}`)
                const json = await res.json()
                setHeaders(json.headers || [])
                setData(json.data || [])
                setPage(1)
            } catch (error) {
                console.error('Failed to fetch data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [dataType])

    const handleExport = () => {
        window.open(`/api/data/export?type=${dataType}&format=csv`, '_blank')
    }

    const totalPages = Math.ceil(data.length / perPage)
    const paginatedData = data.slice((page - 1) * perPage, page * perPage)

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Data Terbuka</h1>
                        <p className="text-slate-600 mt-1">
                            Akses dan unduh data lingkungan terkurasi
                        </p>
                    </div>
                    <Button onClick={handleExport}>
                        <Download className="w-4 h-4 mr-2" />
                        Unduh CSV
                    </Button>
                </div>

                {/* Data Type Selector */}
                <Card className="mb-6">
                    <CardContent className="py-4">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                            <Select
                                value={dataType}
                                onChange={(e) => setDataType(e.target.value)}
                                options={dataTypes}
                                className="w-full sm:w-64"
                            />
                            <div className="text-sm text-slate-600">
                                {data.length} total data
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Data Table */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <TableIcon className="w-5 h-5 text-slate-600" />
                            <h2 className="text-lg font-semibold">
                                {dataTypes.find(t => t.value === dataType)?.label}
                            </h2>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
                            </div>
                        ) : data.length === 0 ? (
                            <div className="text-center py-12 text-slate-500">
                                Tidak ada data tersedia
                            </div>
                        ) : (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-slate-50">
                                            <tr>
                                                {headers.map((header, i) => (
                                                    <th
                                                        key={i}
                                                        className="text-left py-3 px-4 text-sm font-medium text-slate-600 whitespace-nowrap"
                                                    >
                                                        {header}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {paginatedData.map((row, rowIndex) => (
                                                <tr
                                                    key={rowIndex}
                                                    className="border-t border-slate-100 hover:bg-slate-50"
                                                >
                                                    {headers.map((header, colIndex) => (
                                                        <td
                                                            key={colIndex}
                                                            className="py-3 px-4 text-sm whitespace-nowrap"
                                                        >
                                                            {header === 'Level Risiko' ? (
                                                                <RiskBadge level={String(row[header])} />
                                                            ) : header === 'Deskripsi' ? (
                                                                <span className="max-w-xs truncate block" title={String(row[header])}>
                                                                    {String(row[header]).slice(0, 50)}...
                                                                </span>
                                                            ) : (
                                                                String(row[header])
                                                            )}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
                                        <div className="text-sm text-slate-600">
                                            Halaman {page} dari {totalPages}
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                                disabled={page === 1}
                                            >
                                                <ChevronLeft className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                                disabled={page === totalPages}
                                            >
                                                <ChevronRight className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Info */}
                <div className="mt-6 text-sm text-slate-500">
                    <p>
                        Data ini tersedia untuk penggunaan penelitian dan analisis.
                        Harap cantumkan sumber (EcoSentra) saat menggunakan data.
                    </p>
                </div>
            </main>

            <Footer />
        </div>
    )
}
