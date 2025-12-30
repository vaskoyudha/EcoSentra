/**
 * Seed Script - Populate database with mock data
 * Extended version with all 22 new models
 * 
 * Run with: npx tsx scripts/seed.ts
 */

import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import path from 'path'

const dbPath = `file:${path.join(process.cwd(), 'prisma', 'dev.db')}`

const adapter = new PrismaBetterSqlite3({
    url: dbPath,
})

const prisma = new PrismaClient({ adapter })

// Jakarta regions
const regions = [
    { code: 'JKT-U', name: 'Jakarta Utara', latitude: -6.1385, longitude: 106.8636 },
    { code: 'JKT-S', name: 'Jakarta Selatan', latitude: -6.2615, longitude: 106.8106 },
    { code: 'JKT-T', name: 'Jakarta Timur', latitude: -6.2252, longitude: 106.9005 },
    { code: 'JKT-B', name: 'Jakarta Barat', latitude: -6.1673, longitude: 106.7639 },
    { code: 'JKT-P', name: 'Jakarta Pusat', latitude: -6.1866, longitude: 106.8342 },
    { code: 'BKS', name: 'Bekasi', latitude: -6.2383, longitude: 106.9756 },
    { code: 'TGR', name: 'Tangerang', latitude: -6.1783, longitude: 106.6319 },
    { code: 'DPK', name: 'Depok', latitude: -6.4025, longitude: 106.7942 },
    { code: 'BGR', name: 'Bogor', latitude: -6.5971, longitude: 106.8060 },
    { code: 'BDG', name: 'Bandung', latitude: -6.9175, longitude: 107.6191 },
]

const reportCategories = ['sampah', 'udara', 'air', 'banjir', 'kebisingan', 'penghijauan']

const reportDescriptions: Record<string, string[]> = {
    sampah: [
        'Tumpukan sampah di pinggir jalan sudah mengganggu lalu lintas',
        'Sampah rumah tangga tidak diangkut selama 3 hari',
        'Ada pembuangan sampah ilegal di lahan kosong',
        'TPS penuh dan sampah berserakan',
        'Sampah plastik menggenang di saluran air',
    ],
    udara: [
        'Asap pabrik sangat pekat di pagi hari',
        'Bau tidak sedap dari tempat pembuangan',
        'Polusi kendaraan sangat parah di jam sibuk',
        'Pembakaran sampah menyebabkan udara tidak sehat',
        'Debu konstruksi mencemari udara sekitar',
    ],
    air: [
        'Air sungai berubah warna menjadi hitam',
        'Limbah pabrik mencemari sungai',
        'Saluran air tersumbat sampah',
        'Air sumur berbau dan berasa aneh',
        'Pencemaran air dari bengkel motor',
    ],
    banjir: [
        'Genangan air tidak surut sejak kemarin',
        'Drainase tersumbat menyebabkan banjir kecil',
        'Jalan raya tergenang saat hujan lebat',
        'Perumahan terendam banjir setinggi 30cm',
        'Saluran air meluap ke jalan',
    ],
    kebisingan: [
        'Kebisingan konstruksi di malam hari',
        'Suara mesin pabrik mengganggu warga',
        'Klakson kendaraan berlebihan',
        'Musik keras dari tempat hiburan',
        'Kebisingan pesawat yang berlebihan',
    ],
    penghijauan: [
        'Pohon di trotoar butuh perawatan',
        'Taman kota tidak terawat',
        'Perlu penambahan tanaman di pinggir jalan',
        'Rumput liar menutupi taman',
        'Area resapan air perlu ditanami',
    ],
}

// Tree species for planting
const treeSpecies = [
    'Mangga', 'Jambu', 'Trembesi', 'Mahoni', 'Ketapang',
    'Flamboyan', 'Beringin', 'Cemara', 'Palem Raja', 'Tanjung'
]

// Badge definitions
const badgeDefinitions = [
    { code: 'eco_guardian', name: 'Eco Guardian', description: 'Kumpulkan 100 poin pertama', category: 'points', tier: 'bronze', pointsReward: 10 },
    { code: 'green_pioneer', name: 'Green Pioneer', description: 'Tanam 5 pohon pertama', category: 'tree', tier: 'bronze', pointsReward: 25 },
    { code: 'urban_tree_hero', name: 'Urban Tree Hero', description: 'Tanam 20 pohon', category: 'tree', tier: 'gold', pointsReward: 100 },
    { code: 'water_protector', name: 'Water Protector', description: 'Laporkan 5 masalah air', category: 'report', tier: 'silver', pointsReward: 50 },
    { code: 'quiz_master', name: 'Quiz Master', description: 'Selesaikan semua kuis dengan nilai 80+', category: 'education', tier: 'gold', pointsReward: 75 },
    { code: 'community_hero', name: 'Community Hero', description: 'Ikuti 3 aksi komunitas', category: 'community', tier: 'silver', pointsReward: 50 },
    { code: 'report_champion', name: 'Report Champion', description: 'Buat 10 laporan terverifikasi', category: 'report', tier: 'gold', pointsReward: 75 },
    { code: 'daily_streak', name: 'Daily Streak', description: 'Login 7 hari berturut-turut', category: 'points', tier: 'bronze', pointsReward: 20 },
]

// Education modules
const ecoModules = [
    { slug: 'kualitas-udara', title: 'Memahami Kualitas Udara', category: 'udara', difficulty: 'beginner', duration: 10, pointsReward: 15 },
    { slug: 'pengelolaan-sampah', title: 'Pengelolaan Sampah Rumah Tangga', category: 'sampah', difficulty: 'beginner', duration: 15, pointsReward: 15 },
    { slug: 'hemat-air', title: 'Konservasi Air Bersih', category: 'air', difficulty: 'beginner', duration: 12, pointsReward: 15 },
    { slug: 'perubahan-iklim', title: 'Dasar Perubahan Iklim', category: 'iklim', difficulty: 'intermediate', duration: 20, pointsReward: 25 },
    { slug: 'gaya-hidup-hijau', title: 'Gaya Hidup Ramah Lingkungan', category: 'perilaku', difficulty: 'beginner', duration: 15, pointsReward: 20 },
]

function randomFloat(min: number, max: number): number {
    return Math.random() * (max - min) + min
}

function randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomElement<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)]
}

function generateAQI(): { pm25: number; pm10: number; aqi: number } {
    const baseAqi = randomInt(30, 180)
    const pm25 = baseAqi * randomFloat(0.3, 0.5)
    const pm10 = baseAqi * randomFloat(0.6, 0.9)
    return { pm25: Math.round(pm25 * 10) / 10, pm10: Math.round(pm10 * 10) / 10, aqi: baseAqi }
}

async function seed() {
    console.log('🌱 Starting comprehensive seed...')
    console.log(`   Database: ${dbPath}`)

    // Clear existing data (in order of dependencies)
    console.log('  Clearing existing data...')

    // New models first
    await prisma.quizResult.deleteMany()
    await prisma.moduleProgress.deleteMany()
    await prisma.ecoModule.deleteMany()
    await prisma.sustainabilityRoadmap.deleteMany()
    await prisma.solutionMapping.deleteMany()
    await prisma.communityEvent.deleteMany()
    await prisma.treePartnership.deleteMany()
    await prisma.greenCertificate.deleteMany()
    await prisma.userBadge.deleteMany()
    await prisma.badge.deleteMany()
    await prisma.userPoints.deleteMany()
    await prisma.treeAdoption.deleteMany()
    await prisma.plantedTree.deleteMany()
    await prisma.restorationPriority.deleteMany()
    await prisma.complianceRecord.deleteMany()
    await prisma.vulnerableZone.deleteMany()
    await prisma.emergencyAlert.deleteMany()
    await prisma.environmentalStressIndex.deleteMany()
    await prisma.greenSpace.deleteMany()
    await prisma.hazardousWaste.deleteMany()
    await prisma.healthyLivingZone.deleteMany()
    await prisma.waterQuality.deleteMany()
    await prisma.airQualityAlert.deleteMany()
    await prisma.healthIndicator.deleteMany()

    // Existing models
    await prisma.fusedIndex.deleteMany()
    await prisma.citizenReport.deleteMany()
    await prisma.wasteData.deleteMany()
    await prisma.airQuality.deleteMany()
    await prisma.user.deleteMany()
    await prisma.region.deleteMany()

    // Create admin user
    console.log('  Creating users...')
    const adminPassword = await bcrypt.hash('admin123', 12)
    const admin = await prisma.user.create({
        data: {
            email: 'admin@ecosentra.id',
            name: 'Admin EcoSentra',
            role: 'admin',
            passwordHash: adminPassword,
        },
    })

    // Create demo users
    const demoPassword = await bcrypt.hash('demo123', 12)
    const demoUsers = await Promise.all([
        prisma.user.create({ data: { email: 'budi@example.com', name: 'Budi Santoso', role: 'user', passwordHash: demoPassword } }),
        prisma.user.create({ data: { email: 'siti@example.com', name: 'Siti Rahayu', role: 'user', passwordHash: demoPassword } }),
        prisma.user.create({ data: { email: 'ahmad@example.com', name: 'Ahmad Hidayat', role: 'user', passwordHash: demoPassword } }),
    ])

    // Create regions
    console.log('  Creating regions...')
    for (const region of regions) {
        await prisma.region.create({ data: region })
    }
    const createdRegions = await prisma.region.findMany()

    const today = new Date()

    // ============================================
    // EXISTING DATA SEEDING
    // ============================================

    // Generate air quality data (60 days)
    console.log('  Generating air quality data...')
    let airQualityCount = 0
    for (const region of createdRegions) {
        for (let i = 0; i < 60; i++) {
            const date = new Date(today)
            date.setDate(date.getDate() - i)
            date.setHours(12, 0, 0, 0)
            const { pm25, pm10, aqi } = generateAQI()
            await prisma.airQuality.create({
                data: { regionId: region.id, date, pm25, pm10, aqi, source: 'mock' },
            })
            airQualityCount++
        }
    }
    console.log(`    Created ${airQualityCount} air quality records`)

    // Generate waste data (6 months)
    console.log('  Generating waste data...')
    let wasteCount = 0
    for (const region of createdRegions) {
        for (let i = 0; i < 6; i++) {
            const month = new Date(today.getFullYear(), today.getMonth() - i, 1)
            const wasteVolume = randomFloat(500, 2000)
            const recycleRate = randomFloat(15, 55)
            const recycledVolume = wasteVolume * (recycleRate / 100)
            await prisma.wasteData.create({
                data: {
                    regionId: region.id, month,
                    wasteVolume: Math.round(wasteVolume * 10) / 10,
                    recycledVolume: Math.round(recycledVolume * 10) / 10,
                    recycleRate: Math.round(recycleRate * 10) / 10,
                    source: 'mock',
                },
            })
            wasteCount++
        }
    }
    console.log(`    Created ${wasteCount} waste records`)

    // Generate citizen reports (150)
    console.log('  Generating citizen reports...')
    const statuses = ['pending', 'approved', 'approved', 'approved', 'rejected']
    for (let i = 0; i < 150; i++) {
        const region = randomElement(createdRegions)
        const category = randomElement(reportCategories)
        const description = randomElement(reportDescriptions[category])
        const status = randomElement(statuses)
        const createdAt = new Date(today)
        createdAt.setDate(createdAt.getDate() - randomInt(0, 45))
        await prisma.citizenReport.create({
            data: {
                regionId: region.id, category, description,
                latitude: region.latitude + randomFloat(-0.03, 0.03),
                longitude: region.longitude + randomFloat(-0.03, 0.03),
                status, createdAt,
                verifiedAt: status !== 'pending' ? new Date(createdAt.getTime() + randomInt(1, 48) * 3600000) : null,
            },
        })
    }
    console.log('    Created 150 citizen reports')

    // ============================================
    // MODULE A: HEALTH & SAFETY
    // ============================================
    console.log('  Seeding Health & Safety module...')

    // Health Indicators (6 months)
    for (const region of createdRegions) {
        for (let i = 0; i < 6; i++) {
            const month = new Date(today.getFullYear(), today.getMonth() - i, 1)
            await prisma.healthIndicator.create({
                data: {
                    regionId: region.id, month,
                    respiratoryRate: randomFloat(3, 15),
                    waterborneRate: randomFloat(1, 8),
                    skinDiseaseRate: randomFloat(0.5, 5),
                    hospitalVisits: randomInt(50, 500),
                    healthRiskScore: randomFloat(20, 80),
                    source: 'mock',
                },
            })
        }
    }
    console.log('    Created health indicators')

    // Water Quality (30 days)
    const safetyStatuses = ['safe', 'safe', 'caution', 'unsafe']
    for (const region of createdRegions) {
        for (let i = 0; i < 30; i++) {
            const date = new Date(today)
            date.setDate(date.getDate() - i)
            date.setHours(0, 0, 0, 0)
            const status = randomElement(safetyStatuses)
            await prisma.waterQuality.create({
                data: {
                    regionId: region.id, date,
                    phLevel: randomFloat(6.0, 8.5),
                    turbidity: randomFloat(1, 15),
                    dissolvedOxygen: randomFloat(4, 9),
                    conductivity: randomFloat(100, 800),
                    coliformCount: status === 'unsafe' ? randomInt(10, 100) : randomInt(0, 5),
                    metalContaminants: status === 'unsafe' ? randomFloat(30, 70) : randomFloat(0, 20),
                    safetyStatus: status,
                    source: 'mock',
                },
            })
        }
    }
    console.log('    Created water quality records')

    // Healthy Living Zones (current)
    const zoneClasses = ['sehat', 'sehat', 'rawan', 'kritis']
    for (const region of createdRegions) {
        const zoneClass = randomElement(zoneClasses)
        const base = zoneClass === 'sehat' ? 70 : zoneClass === 'rawan' ? 50 : 30
        await prisma.healthyLivingZone.create({
            data: {
                regionId: region.id,
                date: today,
                airQualityScore: base + randomFloat(-10, 15),
                waterQualityScore: base + randomFloat(-10, 15),
                wasteManageScore: base + randomFloat(-10, 15),
                greenSpaceScore: base + randomFloat(-10, 15),
                overallScore: base + randomFloat(-5, 10),
                zoneClass,
            },
        })
    }
    console.log('    Created healthy living zones')

    // Green Space data
    for (const region of createdRegions) {
        const totalArea = randomFloat(100, 500)
        const greenPct = randomFloat(10, 35)
        await prisma.greenSpace.create({
            data: {
                regionId: region.id, date: today,
                totalAreaHa: totalArea,
                greenAreaHa: totalArea * (greenPct / 100),
                greenPercentage: greenPct,
                targetPercentage: 30,
                parkCount: randomInt(5, 30),
                treeCount: randomInt(1000, 10000),
                canopyCoverage: randomFloat(8, 25),
                recommendedAreaHa: totalArea * 0.3 - (totalArea * greenPct / 100),
                priorityScore: 100 - (greenPct / 30 * 100),
                source: 'mock',
            },
        })
    }
    console.log('    Created green space records')

    // Environmental Stress Index
    const stressLevels = ['rendah', 'sedang', 'tinggi', 'ekstrem']
    for (const region of createdRegions) {
        const overall = randomFloat(20, 80)
        await prisma.environmentalStressIndex.create({
            data: {
                regionId: region.id, date: today,
                pollutionStress: randomFloat(20, 80),
                densityStress: randomFloat(30, 90),
                wasteStress: randomFloat(20, 70),
                noiseStress: randomFloat(20, 60),
                heatStress: randomFloat(30, 70),
                overallStress: overall,
                stressLevel: overall < 25 ? 'rendah' : overall < 50 ? 'sedang' : overall < 75 ? 'tinggi' : 'ekstrem',
            },
        })
    }
    console.log('    Created stress indices')

    // Vulnerable Zones
    const protectionLevels = ['adequate', 'needs_improvement', 'critical']
    for (const region of createdRegions) {
        await prisma.vulnerableZone.create({
            data: {
                regionId: region.id, date: today,
                childPopulation: randomInt(10000, 100000),
                elderlyPopulation: randomInt(5000, 50000),
                schoolCount: randomInt(10, 100),
                healthFacilityCount: randomInt(5, 30),
                riskExposureScore: randomFloat(20, 80),
                protectionLevel: randomElement(protectionLevels),
                recommendations: JSON.stringify(['Tingkatkan akses fasilitas kesehatan', 'Tambah ruang bermain anak']),
            },
        })
    }
    console.log('    Created vulnerable zones')

    // Compliance Records
    for (const region of createdRegions) {
        const facilityTypes = ['industri', 'komersial', 'publik']
        for (let i = 0; i < 3; i++) {
            const isCompliant = Math.random() > 0.3
            await prisma.complianceRecord.create({
                data: {
                    regionId: region.id,
                    facilityName: `Fasilitas ${region.name} ${i + 1}`,
                    facilityType: facilityTypes[i],
                    assessmentDate: today,
                    airEmissionCompliant: isCompliant || Math.random() > 0.5,
                    wasteDisposalCompliant: isCompliant || Math.random() > 0.5,
                    waterDischargeCompliant: isCompliant || Math.random() > 0.5,
                    noiseCompliant: isCompliant || Math.random() > 0.3,
                    overallCompliant: isCompliant,
                    complianceScore: isCompliant ? randomFloat(70, 100) : randomFloat(30, 69),
                    violations: isCompliant ? null : JSON.stringify(['Emisi melebihi batas']),
                },
            })
        }
    }
    console.log('    Created compliance records')

    // ============================================
    // MODULE B: TREE & GAMIFICATION
    // ============================================
    console.log('  Seeding Tree & Gamification module...')

    // Badges
    for (const badge of badgeDefinitions) {
        await prisma.badge.create({
            data: {
                code: badge.code,
                name: badge.name,
                description: badge.description,
                category: badge.category,
                tier: badge.tier,
                pointsReward: badge.pointsReward,
                requirement: JSON.stringify({ type: badge.category }),
            },
        })
    }
    console.log('    Created badges')

    // User Points
    for (const user of demoUsers) {
        await prisma.userPoints.create({
            data: {
                userId: user.id,
                totalPoints: randomInt(50, 500),
                level: randomInt(1, 5),
                streak: randomInt(0, 14),
            },
        })
    }
    console.log('    Created user points')

    // Planted Trees
    const allUsers = [admin, ...demoUsers]
    for (let i = 0; i < 50; i++) {
        const region = randomElement(createdRegions)
        const user = randomElement(allUsers)
        const plantedAt = new Date(today)
        plantedAt.setDate(plantedAt.getDate() - randomInt(0, 180))
        const daysSincePlanted = Math.floor((today.getTime() - plantedAt.getTime()) / (1000 * 60 * 60 * 24))

        await prisma.plantedTree.create({
            data: {
                regionId: region.id,
                userId: user.id,
                treeSpecies: randomElement(treeSpecies),
                nickname: Math.random() > 0.5 ? `Pohon ${randomInt(1, 999)}` : null,
                latitude: region.latitude + randomFloat(-0.02, 0.02),
                longitude: region.longitude + randomFloat(-0.02, 0.02),
                plantedAt,
                height: 30 + daysSincePlanted * 0.5,
                status: daysSincePlanted > 365 ? 'mature' : daysSincePlanted > 90 ? 'growing' : 'planted',
                estimatedCO2: daysSincePlanted * 0.02,
                estimatedO2: daysSincePlanted * 0.015,
                tempReduction: Math.min(0.5, daysSincePlanted * 0.001),
            },
        })
    }
    console.log('    Created 50 planted trees')

    // Restoration Priorities
    for (const region of createdRegions) {
        const deficit = randomFloat(5, 25)
        await prisma.restorationPriority.create({
            data: {
                regionId: region.id, date: today,
                pollutionLevel: randomFloat(30, 80),
                greenSpaceDeficit: deficit,
                restorationScore: deficit * 4,
                recommendedTrees: Math.round(deficit * 100),
                priorityLevel: deficit > 20 ? 'critical' : deficit > 15 ? 'high' : deficit > 10 ? 'medium' : 'low',
                targetSpecies: JSON.stringify(['Trembesi', 'Mahoni', 'Ketapang']),
            },
        })
    }
    console.log('    Created restoration priorities')

    // ============================================
    // MODULE C: EDUCATION
    // ============================================
    console.log('  Seeding Education module...')

    for (const mod of ecoModules) {
        await prisma.ecoModule.create({
            data: {
                slug: mod.slug,
                title: mod.title,
                description: `Pelajari tentang ${mod.title.toLowerCase()} dan bagaimana Anda dapat berkontribusi.`,
                content: `<h2>${mod.title}</h2><p>Konten modul pembelajaran akan ditampilkan di sini.</p>`,
                category: mod.category,
                difficulty: mod.difficulty,
                duration: mod.duration,
                pointsReward: mod.pointsReward,
                order: ecoModules.indexOf(mod),
                isPublished: true,
            },
        })
    }
    console.log('    Created education modules')

    // ============================================
    // MODULE D: COMMUNITY
    // ============================================
    console.log('  Seeding Community module...')

    // Community Events
    const eventTypes = ['cleanup', 'planting', 'education', 'monitoring']
    for (const region of createdRegions.slice(0, 5)) {
        for (let i = 0; i < 2; i++) {
            const startDate = new Date(today)
            startDate.setDate(startDate.getDate() + randomInt(-30, 30))
            await prisma.communityEvent.create({
                data: {
                    regionId: region.id,
                    title: `Aksi ${randomElement(['Bersih', 'Hijau', 'Peduli'])} ${region.name}`,
                    description: 'Bergabunglah bersama komunitas untuk menjaga lingkungan.',
                    eventType: randomElement(eventTypes),
                    location: `Taman ${region.name}`,
                    latitude: region.latitude,
                    longitude: region.longitude,
                    startDate,
                    maxParticipants: randomInt(20, 100),
                    currentParticipants: randomInt(5, 50),
                    status: startDate > today ? 'upcoming' : 'completed',
                    organizerName: 'Komunitas EcoSentra',
                },
            })
        }
    }
    console.log('    Created community events')

    // Solution Mappings
    const problemTypes = ['sampah', 'polusi', 'air', 'kehijauan']
    for (const region of createdRegions) {
        await prisma.solutionMapping.create({
            data: {
                regionId: region.id,
                problemType: randomElement(problemTypes),
                problemDesc: 'Masalah lingkungan yang perlu ditangani',
                solutions: JSON.stringify(['Bank sampah terdekat', 'Program daur ulang', 'Edukasi masyarakat']),
                resources: JSON.stringify(['Alamat bank sampah', 'Kontak petugas']),
                isVerified: true,
            },
        })
    }
    console.log('    Created solution mappings')

    // ============================================
    // FUSION PIPELINE
    // ============================================
    console.log('  Running fusion pipeline...')
    for (let i = 0; i < 30; i++) {
        const date = new Date(today)
        date.setDate(date.getDate() - i)
        date.setHours(0, 0, 0, 0)

        for (const region of createdRegions) {
            const airData = await prisma.airQuality.findFirst({
                where: { regionId: region.id, date: { gte: date, lt: new Date(date.getTime() + 86400000) } },
            })
            const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
            const wasteData = await prisma.wasteData.findFirst({
                where: { regionId: region.id, month: monthStart },
            })
            const thirtyDaysAgo = new Date(date)
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
            const reports = await prisma.citizenReport.findMany({
                where: { regionId: region.id, createdAt: { gte: thirtyDaysAgo, lte: date } },
            })

            const aqi = airData?.aqi || 100
            let airScore = 100
            if (aqi <= 50) airScore = 100 - (aqi * 0.4)
            else if (aqi <= 100) airScore = 80 - ((aqi - 50) * 0.4)
            else if (aqi <= 150) airScore = 60 - ((aqi - 100) * 0.4)
            else if (aqi <= 200) airScore = 40 - ((aqi - 150) * 0.4)
            else airScore = Math.max(0, 20 - ((aqi - 200) * 0.1))

            const wasteScore = wasteData ? Math.min(100, wasteData.recycleRate * 1.5) : 50
            const reportCount = reports.length
            const approvedCount = reports.filter(r => r.status === 'approved').length
            let reportScore = 100
            if (reportCount > 0) {
                const approvedRatio = approvedCount / reportCount
                reportScore = Math.max(0, 100 - reportCount * 2 * approvedRatio)
            }

            const overallScore = airScore * 0.4 + wasteScore * 0.3 + reportScore * 0.3
            let riskLevel = 'low'
            if (overallScore < 80) riskLevel = 'medium'
            if (overallScore < 60) riskLevel = 'high'
            if (overallScore < 40) riskLevel = 'critical'

            await prisma.fusedIndex.upsert({
                where: { regionId_date: { regionId: region.id, date } },
                update: {
                    airScore: Math.round(airScore * 10) / 10,
                    wasteScore: Math.round(wasteScore * 10) / 10,
                    reportScore: Math.round(reportScore * 10) / 10,
                    overallScore: Math.round(overallScore * 10) / 10,
                    riskLevel,
                },
                create: {
                    regionId: region.id, date,
                    airScore: Math.round(airScore * 10) / 10,
                    wasteScore: Math.round(wasteScore * 10) / 10,
                    reportScore: Math.round(reportScore * 10) / 10,
                    overallScore: Math.round(overallScore * 10) / 10,
                    riskLevel,
                },
            })
        }
    }
    const fusedCount = await prisma.fusedIndex.count()
    console.log(`    Created ${fusedCount} fused index records`)

    // Summary
    console.log('\n✅ Comprehensive seed completed!')
    console.log('\n📊 Summary:')
    console.log(`   - ${createdRegions.length} regions`)
    console.log(`   - ${airQualityCount} air quality records`)
    console.log(`   - ${wasteCount} waste data records`)
    console.log(`   - 150 citizen reports`)
    console.log(`   - ${fusedCount} fused index records`)
    console.log(`   - Health indicators, water quality, zones, etc.`)
    console.log(`   - 50 planted trees`)
    console.log(`   - ${badgeDefinitions.length} badges`)
    console.log(`   - ${ecoModules.length} education modules`)
    console.log('\n🔑 Credentials:')
    console.log('   Admin: admin@ecosentra.id / admin123')
    console.log('   Demo: budi@example.com / demo123')
}

seed()
    .catch((e) => {
        console.error('❌ Seed failed:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
