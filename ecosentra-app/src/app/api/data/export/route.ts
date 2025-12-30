import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const type = searchParams.get('type') || 'fused'
        const regionId = searchParams.get('regionId')

        let data: Record<string, unknown>[] = []
        let headers: string[] = []

        const whereRegion = regionId ? { regionId: parseInt(regionId) } : {}

        switch (type) {
            case 'air':
                const airData = await prisma.airQuality.findMany({
                    where: whereRegion,
                    orderBy: { date: 'desc' },
                    take: 500,
                    include: { region: true },
                })
                headers = ['Tanggal', 'Wilayah', 'PM2.5', 'PM10', 'AQI', 'Sumber']
                data = airData.map(d => ({
                    Tanggal: d.date.toISOString().split('T')[0],
                    Wilayah: d.region.name,
                    'PM2.5': d.pm25,
                    'PM10': d.pm10,
                    AQI: d.aqi,
                    Sumber: d.source,
                }))
                break

            case 'waste':
                const wasteData = await prisma.wasteData.findMany({
                    where: whereRegion,
                    orderBy: { month: 'desc' },
                    take: 100,
                    include: { region: true },
                })
                headers = ['Bulan', 'Wilayah', 'Volume Sampah (ton)', 'Volume Daur Ulang (ton)', 'Tingkat Daur Ulang (%)', 'Sumber']
                data = wasteData.map(d => ({
                    Bulan: d.month.toISOString().slice(0, 7),
                    Wilayah: d.region.name,
                    'Volume Sampah (ton)': d.wasteVolume,
                    'Volume Daur Ulang (ton)': d.recycledVolume,
                    'Tingkat Daur Ulang (%)': d.recycleRate,
                    Sumber: d.source,
                }))
                break

            case 'reports':
                const reports = await prisma.citizenReport.findMany({
                    where: { ...whereRegion, status: 'approved' },
                    orderBy: { createdAt: 'desc' },
                    take: 500,
                    include: { region: true },
                })
                headers = ['Tanggal', 'Wilayah', 'Kategori', 'Deskripsi', 'Latitude', 'Longitude']
                data = reports.map(r => ({
                    Tanggal: r.createdAt.toISOString().split('T')[0],
                    Wilayah: r.region.name,
                    Kategori: r.category,
                    Deskripsi: r.description,
                    Latitude: r.latitude,
                    Longitude: r.longitude,
                }))
                break

            case 'fused':
            default:
                const fusedData = await prisma.fusedIndex.findMany({
                    where: whereRegion,
                    orderBy: { date: 'desc' },
                    take: 500,
                    include: { region: true },
                })
                headers = ['Tanggal', 'Wilayah', 'Skor Udara', 'Skor Sampah', 'Skor Laporan', 'Skor Total', 'Level Risiko']
                data = fusedData.map(d => ({
                    Tanggal: d.date.toISOString().split('T')[0],
                    Wilayah: d.region.name,
                    'Skor Udara': d.airScore,
                    'Skor Sampah': d.wasteScore,
                    'Skor Laporan': d.reportScore,
                    'Skor Total': d.overallScore,
                    'Level Risiko': d.riskLevel,
                }))
        }

        // Check if CSV export requested
        const format = searchParams.get('format')
        if (format === 'csv') {
            const csvRows = [headers.join(',')]
            data.forEach(row => {
                const values = headers.map(h => {
                    const value = row[h]
                    // Escape quotes and wrap in quotes if contains comma
                    const strValue = String(value)
                    if (strValue.includes(',') || strValue.includes('"')) {
                        return `"${strValue.replace(/"/g, '""')}"`
                    }
                    return strValue
                })
                csvRows.push(values.join(','))
            })

            return new NextResponse(csvRows.join('\n'), {
                headers: {
                    'Content-Type': 'text/csv',
                    'Content-Disposition': `attachment; filename="ecosentra-${type}-data.csv"`,
                },
            })
        }

        return NextResponse.json({ headers, data, total: data.length })
    } catch (error) {
        console.error('Data export error:', error)
        return NextResponse.json(
            { error: 'Gagal memuat data' },
            { status: 500 }
        )
    }
}
