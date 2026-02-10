# Master Travel Tracker

A full-stack web app that tracks everywhere you've visited — from countries and states down to cities, restaurants, and landmarks. See your progress, plan trips, and share recap pages with friends.

## Features

- **Multi-depth tracking**: Country → State → City → Places (restaurants, landmarks, museums, etc.)
- **Progress dashboards**: See "28 of 230 countries visited" with visual progress bars
- **Major city scoring**: Completion percentages based on configurable major-city lists
- **Trip management**: Create trips with date ranges, link countries/cities/places
- **Place logging**: Name, category, date, recommendation, notes, and tags per place
- **Shareable recaps**: Generate tokenized read-only links for country or city recaps
- **Tracker collections**: "Wonders of the World" and custom trackers with checkbox progress
- **Search**: Global search across countries, cities, and places
- **Data export**: Full JSON export of all your travel data

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 |
| Backend | Next.js API routes |
| Database | SQLite via Prisma 7 (scales to Postgres) |
| Auth | NextAuth.js v5 (email/password credentials) |
| Validation | Zod v4 |
| Testing | Vitest |

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment

```bash
cp .env.example .env
# Edit .env if needed — defaults work for local dev
```

### 3. Run database migrations

```bash
npx prisma migrate dev
```

### 4. Generate Prisma client

```bash
npx prisma generate
```

### 5. Seed the database

Seeds ~250 countries, 51 US states, major cities for all states + 10 countries, a demo user, sample trips/visits/places, and a "Wonders of the World" tracker.

```bash
npx tsx prisma/seed.ts
```

### 6. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo Account

After seeding, log in with:
- **Email**: `demo@example.com`
- **Password**: `password123`

## Project Structure

```
src/
├── app/
│   ├── (app)/              # Auth-gated app pages
│   │   ├── dashboard/      # Main dashboard with stats
│   │   ├── countries/      # Countries list + detail
│   │   ├── states/[id]/    # State detail
│   │   ├── cities/[id]/    # City detail
│   │   ├── trips/          # Trips CRUD
│   │   ├── places/         # Places list
│   │   ├── trackers/       # Trackers list + detail
│   │   ├── search/         # Global search
│   │   └── settings/       # Export + share links
│   ├── (auth)/             # Login + register pages
│   ├── api/                # REST API routes
│   │   ├── visits/         # Visit CRUD
│   │   ├── trips/          # Trip CRUD
│   │   ├── places/         # Place CRUD
│   │   ├── trackers/       # Tracker CRUD + item toggle
│   │   ├── search/         # Search endpoint
│   │   ├── share/          # Share link create/revoke/public
│   │   ├── dashboard/      # Dashboard stats
│   │   └── export/         # JSON data export
│   └── share/[token]/      # Public share page (no auth)
├── components/
│   ├── ui/                 # Button, Card, Modal, ProgressBar, Badge, etc.
│   ├── layout/             # Navbar, AppLayout, Providers
│   ├── forms/              # QuickAddVisit, PlaceForm, TripForm
│   └── dashboard/          # StatsGrid, RecentActivity
├── lib/
│   ├── auth.ts             # NextAuth config + helpers
│   ├── db.ts               # Prisma client singleton
│   ├── validations.ts      # Zod schemas
│   └── progress.ts         # Progress calculation utils
└── types/
    └── next-auth.d.ts      # Session type extensions
```

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new user |
| GET/POST | `/api/visits` | List/create visits |
| DELETE | `/api/visits/[id]` | Remove a visit |
| GET/POST | `/api/trips` | List/create trips |
| GET/PUT/DELETE | `/api/trips/[id]` | Trip detail/update/delete |
| GET/POST | `/api/places` | List/create places |
| GET/PUT/DELETE | `/api/places/[id]` | Place detail/update/delete |
| GET/POST | `/api/trackers` | List/create trackers |
| GET | `/api/trackers/[id]` | Tracker with items |
| PUT | `/api/trackers/[id]/items/[itemId]` | Toggle tracker item |
| GET | `/api/search?q=...` | Search countries/cities/places |
| POST | `/api/share` | Create share link |
| POST | `/api/share/revoke` | Revoke share link |
| GET | `/api/share/[token]` | Public share data |
| GET | `/api/dashboard` | Dashboard stats |
| GET | `/api/export` | Export all user data as JSON |

## Running Tests

```bash
npm test           # Run once
npm run test:watch # Watch mode
```

## Data Export

Click "Export Data" in Settings, or call the API directly:

```bash
curl -H "Cookie: <session>" http://localhost:3000/api/export > my-travel-data.json
```

The export includes a `schemaVersion: "1.0"` field for future compatibility.

## Share Links

1. Visit any country or city detail page
2. Click "Share Recap"
3. Copy the generated link — it's a tokenized URL like `/share/abc123xyz`
4. Friends see a read-only recap page (no login needed)
5. Revoke links anytime from Settings

## Database

SQLite for local dev (zero config). The Prisma schema is designed to scale to Postgres:

```bash
# Switch to Postgres: update .env DATABASE_URL and prisma/schema.prisma provider
npx prisma migrate dev
```

### Useful commands

```bash
npx prisma studio      # Visual database browser
npx prisma migrate dev  # Apply schema changes
npx tsx prisma/seed.ts  # Re-seed data
```

## Roadmap

- [ ] **Maps integration**: Interactive world map with visited countries highlighted
- [ ] **Photo uploads**: Attach photos to places and trips
- [ ] **Social features**: Follow friends, see their travel stats
- [ ] **Richer datasets**: Full major-city lists for all countries
- [ ] **Import**: Import from Google Maps Timeline, TripIt, etc.
- [ ] **Mobile app**: React Native companion app
- [ ] **Advanced analytics**: Travel heatmaps, time-based trends
- [ ] **Collaborative trips**: Plan trips with friends
- [ ] **Achievements/badges**: Unlock badges for milestones
- [ ] **Multi-language support**: i18n for global users
