# EcoSentra 🌱

Portal Data Lingkungan Terpadu - Platform fusion data lingkungan untuk mendukung keputusan berbasis bukti dan partisipasi masyarakat.

## 📋 Fitur

- **Dashboard Interaktif** - Pantau indikator lingkungan dengan KPI cards dan visualisasi chart
- **Peta Risiko** - Lihat sebaran masalah lingkungan dengan overlay risiko wilayah
- **Laporan Warga** - Form pelaporan masalah lingkungan dengan location picker
- **Data Terbuka** - Akses dan unduh data lingkungan terkurasi (CSV export)
- **Insight AI** - Analisis dan rekomendasi berbasis rule-based AI
- **Admin Panel** - Moderasi dan verifikasi laporan warga

## 🏗️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Map | Leaflet + React-Leaflet |
| Database | SQLite with Prisma ORM |
| Icons | Lucide React |

### Arsitektur

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                   │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│  │Dashboard│ │   Map   │ │  Lapor  │ │  Data   │       │
│  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘       │
│       └───────────┴───────────┴───────────┘             │
│                         │                               │
│              ┌──────────▼──────────┐                    │
│              │    API Routes       │                    │
│              └──────────┬──────────┘                    │
│                         │                               │
│         ┌───────────────┼───────────────┐               │
│         ▼               ▼               ▼               │
│ ┌──────────────┐ ┌─────────────┐ ┌─────────────┐       │
│ │ Fusion Svc   │ │ Insight Svc │ │  Auth Svc   │       │
│ └──────────────┘ └─────────────┘ └─────────────┘       │
│                         │                               │
│              ┌──────────▼──────────┐                    │
│              │   Prisma + SQLite   │                    │
│              └─────────────────────┘                    │
└─────────────────────────────────────────────────────────┘
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm atau yarn

### Installation

```bash
# Clone repository (jika dari git)
cd ecosentra-app

# Install dependencies
npm install

# Setup database
npx prisma generate
npx prisma db push

# Seed database dengan data contoh
npm run seed

# Run development server
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

### Environment Variables

Buat file `.env` dengan isi:

```env
# Database
DATABASE_URL="file:./prisma/dev.db"

# NextAuth
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Optional: OpenAI for AI Insights
GEMINI_API_KEY=""

# Optional: IQAir for real air quality data (Community: 500 calls/month)
IQAIR_API_KEY=""
```

## 📊 Database Schema

```
┌─────────────┐       ┌─────────────┐
│   Region    │───────│ AirQuality  │
│             │       │             │
│ id          │       │ pm25, pm10  │
│ code        │       │ aqi, date   │
│ name        │       └─────────────┘
│ lat, long   │
└──────┬──────┘       ┌─────────────┐
       │              │  WasteData  │
       ├──────────────│             │
       │              │ volume      │
       │              │ recycleRate │
       │              └─────────────┘
       │
       │              ┌─────────────┐
       ├──────────────│ CitizenRpt  │
       │              │             │
       │              │ category    │
       │              │ status      │
       │              └─────────────┘
       │
       │              ┌─────────────┐
       └──────────────│ FusedIndex  │
                      │             │
                      │ airScore    │
                      │ wasteScore  │
                      │ overallScore│
                      └─────────────┘
```

## 📡 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/dashboard/summary` | GET | KPI summary data |
| `/api/dashboard/trends` | GET | Time series trend data |
| `/api/regions` | GET | List all regions |
| `/api/reports` | GET | List citizen reports |
| `/api/reports` | POST | Submit new report |
| `/api/reports/[id]` | PATCH | Update report status |
| `/api/fused-index` | GET | Fused environmental index |
| `/api/insights` | GET | AI-generated insights |
| `/api/data/export` | GET | Export data as JSON/CSV |
| `/api/external/air-quality` | GET | Fetch real air quality data from IQAir |

## 🧪 Testing

```bash
# Jalankan development server
npm run dev

# Test API endpoints
curl http://localhost:3000/api/dashboard/summary

# Test data export
curl "http://localhost:3000/api/data/export?type=fused&format=csv" -o data.csv
```

## 📁 Project Structure

```
ecosentra-app/
├── src/
│   ├── app/                 # Next.js App Router pages
│   │   ├── api/             # API routes
│   │   ├── dashboard/       # Dashboard page
│   │   ├── peta/            # Map page
│   │   ├── lapor/           # Report form page
│   │   ├── data/            # Data table page
│   │   ├── insight/         # AI Insight page
│   │   └── admin/           # Admin panel
│   ├── components/          # React components
│   │   ├── ui/              # Base UI components
│   │   ├── layout/          # Navbar, Footer
│   │   ├── charts/          # Chart components
│   │   └── map/             # Map components
│   └── lib/                 # Utilities
│       ├── db.ts            # Prisma client
│       ├── fusion.ts        # Fusion pipeline
│       ├── insights.ts      # AI insights service
│       └── auth.ts          # Auth utilities
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── dev.db               # SQLite database
├── scripts/
│   └── seed.ts              # Data seeding script
└── public/                  # Static assets
```

## 🔐 Default Credentials

Admin login (untuk development):
- Email: `admin@ecosentra.id`
- Password: `admin123`

## 🗓️ Roadmap

### v1.0 (Current - MVP)
- ✅ Basic data fusion (3 sources)
- ✅ Dashboard with charts
- ✅ Map visualization
- ✅ Citizen reporting
- ✅ Rule-based insights
- ✅ Admin moderation

### v1.5 (Planned)
- 🔄 Real-time data integration
- 🔄 Enhanced charts
- 🔄 Image upload for reports
- 🔄 Email notifications

### v2.0 (Future)
- 🔮 Live data connectors (BMKG, KLHK)
- 🔮 Advanced ML predictions
- 🔮 Multi-tenant support
- 🔮 Mobile app

## 📝 License

MIT License

---

Built with 💚 for a greener Indonesia
