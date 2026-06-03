# CarScouters

A Next.js web app that scores used vehicles A–F for 5-year repair risk. Users can paste a listing URL or enter vehicle details manually to get a risk score powered by NHTSA data and curated known issues.

**Live at:** [carscouters.com](https://carscouters.com)

📖 **For complete documentation, see [CLAUDE.md](./CLAUDE.md)**

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Installation

1. Clone the repository
2. Install dependencies:

```bash
pnpm install
```

3. Set up environment variables:

```bash
cp .env.example .env
```

Edit `.env` and set `DATABASE_URL` (defaults to SQLite):

```
DATABASE_URL="file:./dev.db"
```

4. Set up the database:

```bash
pnpm db:migrate
pnpm db:seed
```

5. Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Features

- **Home Page**: Paste a CarGurus/Autotrader/Cars.com URL or manually enter vehicle details
- **Rankings Page**: Browse and filter vehicles by budget and category
- **Vehicle Details**: See A-F reliability grade, known issues, and repair cost estimates
- **Light Theme**: Clean, professional design optimized for readability

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (dev) / PostgreSQL (production)
- **ORM**: Prisma
- **Fonts**: Barlow Condensed, Barlow, JetBrains Mono

## Project Structure

```
carscouters/
├── app/                    # Next.js app router pages
│   ├── page.tsx           # Home - vehicle lookup
│   ├── rankings/          # Rankings page
│   ├── results/[slug]/    # Score results
│   └── vehicles/[slug]/   # SEO vehicle pages
├── components/            # React components
├── lib/                   # Utilities and logic
├── data/                  # Seed data
├── prisma/               # Database schema
└── scripts/              # Build and seed scripts
```

## Available Commands

```bash
pnpm dev             # Start dev server
pnpm build           # Production build
pnpm start           # Start production server
pnpm lint            # Run ESLint
pnpm typecheck       # Run TypeScript compiler
pnpm db:migrate      # Run Prisma migrations
pnpm db:seed         # Seed database from data/issues.json
pnpm db:sync-sheets  # Sync data from Google Sheets
pnpm db:studio       # Open Prisma Studio
```

## Design System

- **Background**: `#f8f9fa` (light gray)
- **Surface**: `#ffffff` (white cards)
- **Border**: `#e5e7eb` (subtle borders)
- **Accent**: `#3b82f6` (blue)
- **Grade Colors**:
  - A: `#22c55e` (green)
  - B: `#84cc16` (lime)
  - C: `#eab308` (yellow)
  - D: `#f97316` (orange)
  - F: `#ef4444` (red)

## Adding Vehicles

### Option 1: Google Sheets (Recommended for manual data entry)

1. Set up Google Sheets integration following `GOOGLE_SHEETS_SETUP.md`
2. Use the template in `SHEETS_TEMPLATE.md` to structure your data
3. Sync data to the database:

```bash
pnpm db:sync-sheets
```

### Option 2: JSON File

Edit `data/issues.json` to add new vehicles and their known issues, then run:

```bash
pnpm db:seed
```

## License

MIT
