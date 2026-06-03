# CarScouters - Project Documentation

A Next.js web app that scores used vehicles A–F for 5-year repair risk. Data-driven reliability scores powered by NHTSA data, TSBs, and verified failure patterns.

**Live Domain:** carscouters.com
**Google Sheet Data Source:** https://docs.google.com/spreadsheets/d/1TrYcqB1RLu_LiePhsbWF_waFFaOeNCtcFd5b6bbwtbA/edit

---

## Key Design Principles

### Data Transparency
- **Methodology page** (`/about/methodology`) explains how we collect data and calculate scores
- **Issue cards** show severity, prevalence, repair costs, and data sources
- **PowerGraph** breaks down what factors affect each score
- **Tooltips** explain metrics in plain language

### Engine-Specific Scoring
- Different engines = different reliability (e.g., BMW B58 vs N20)
- Each vehicle variant gets its own slug (e.g., `bmw-3-series-340i-b58`)
- Issues are tagged by scope: Engine-Specific, Shared, or Hybrid/EV-Specific
- Prevents penalizing reliable engines for failures of unreliable siblings

### Nuanced Severity System
- **5-tier severity** balances cost + consequence (not just repair price)
- A $1,500 head gasket failure (destroys engine if ignored) = Severe
- A $2,000 infotainment screen replacement (no cascading damage) = Moderate
- **Prevalence tier** separates issue frequency from severity
- A rare catastrophic failure ≠ chronic design flaw with lower repair cost

### User Experience
- **URL-based filter persistence** — filters survive navigation, browser back button works
- **Cascading vehicle selectors** — only show options where we have data
- **No invalid combinations** — can't select "1975 Toyota Camry" if we don't have data for it
- **Vehicles with 0 issues hidden** — prevents misleading A+ grades for no-data cars

### Future Vision: "Trustpilot for Cars"
- Owner reviews component ready (dummy data, needs backend)
- Star ratings + verified owner badges
- Combine data-driven scores with real ownership experiences
- Build trust through transparency and community contributions

---

## Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** SQLite (dev) → PostgreSQL (prod via Neon)
- **ORM:** Prisma
- **Data Source:** Google Sheets (synced to database)
- **Deployment:** WP Engine (Next.js hosting)
- **Package manager:** pnpm

---

## Design System

**Aesthetic:** Road & Track / Motor Trend-inspired clean, photo-first design

### Typography
- **Headings:** Cabinet Grotesk - Bold, modern sans-serif
- **Body:** Inter - Clean, readable for all content
- **Sizes:** Generous (text-base for body, text-3xl for section headers)

### Colors
```
Primary Colors:
- Emerald (Critics): #10b981 (emerald-500)
- Blue (Owners): #3b82f6 (blue-500)
- Amber (Certified): #fbbf24 (amber-400)

Gray Scale:
- 50: #F9FAFB
- 100: #F3F4F6
- 200: #E5E7EB (subtle borders)
- 600: #4B5563
- 700: #374151
- 900: #111827 (buttons, text)

Backgrounds:
- Main: white
- Cards: white with shadows
- Sections: Alternating white / gray-50 / gradients
- Hero overlays: black/70 with gradients

Grades:
- A: #10b981 (emerald)
- B: #7cb342 (lime green)
- C: #f59e0b (amber)
- D: #f57c00 (orange)
- F: #d32f2f (red)
```

### Key Design Elements
- **Large hero images** (500-600px) with dark overlays and white text
- **Subtle shadows** instead of thick borders (shadow-sm, shadow-md)
- **Clean score circles** with no borders, subtle shadows
- **Generous spacing** (gap-6, gap-8, py-6, py-8)
- **Rounded corners**: lg (8px) for cards, xl (12px) for sections, full for pills
- **Borders**: 1px gray-200 (subtle) or none (shadow-based depth)
- **Buttons**: bg-gray-900 with rounded-lg, hover:bg-gray-800
- **Professional photography** featured prominently

---

## Project Structure

```
carscouters/
├── app/
│   ├── page.tsx                      # Home — vehicle lookup (URL paste + manual entry)
│   ├── about/
│   │   └── methodology/page.tsx      # Methodology page (data collection + scoring algorithm)
│   ├── results/[slug]/page.tsx       # Score results page
│   ├── rankings/
│   │   ├── page.tsx                  # Rankings page — Top 3 per category, or filtered view
│   │   └── RankingsClient.tsx        # Client component with URL-based filter state
│   ├── vehicles/[slug]/page.tsx      # Compact SEO pages per vehicle with sticky sidebar
│   ├── compare/
│   │   ├── page.tsx                  # Vehicle comparison page (up to 4 vehicles)
│   │   └── CompareClient.tsx         # Client component with 4-box selector
│   ├── api/
│   │   ├── sync-sheets/route.ts      # API endpoint for Google Apps Script triggers
│   │   ├── vehicles/route.ts         # API endpoint for fetching all vehicles
│   │   └── vehicle/[slug]/route.ts   # API endpoint for fetching single vehicle with issues
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── AboutDropdown.tsx             # Header dropdown for About menu
│   ├── AddToCompareButton.tsx        # Button to add vehicle to comparison flyout
│   ├── BackButton.tsx                # Browser history back button (gray text, not white)
│   ├── CompareCard.tsx               # Vehicle card for comparison page (with remove button)
│   ├── ComparisonFlyout.tsx          # Floating comparison tab + flyout panel (4-box grid)
│   ├── FilterChips.tsx               # Budget + category chip filters (vertical stacked)
│   ├── GradeBadge.tsx                # A–F badge with tinted backgrounds
│   ├── IssueCard.tsx                 # Single known issue display with 5-tier severity
│   ├── LayoutWithComparison.tsx      # Wrapper to add ComparisonFlyout to all pages (except home)
│   ├── MaintenanceCostCard.tsx       # Maintenance cost breakdown card (dummy data)
│   ├── PowerGraph.tsx                # Circular score gauge with issue breakdown
│   ├── RankCard.tsx                  # OLD vehicle card (not used anymore)
│   ├── RankingCard.tsx               # NEW vehicle card with image/excerpt/all scores
│   ├── ReviewSection.tsx             # Owner reviews with star ratings (dummy data)
│   ├── ScoreCard.tsx                 # Full result card (grade + stats + issues)
│   ├── UserScoreCard.tsx             # Trustpilot-style user review card with star distribution
│   ├── VehicleSelector.tsx           # Cascading dropdowns: Make → Model → Year Start → Year End
│   ├── VehicleSelectorModal.tsx      # Modal version of vehicle selector for comparison flyout
│   └── WarrantyCTA.tsx               # Affiliate CTA — only shown on D/F grades
├── lib/
│   ├── scoring.ts                    # Core scoring algorithm with 5-tier severity + prevalence
│   ├── nhtsa.ts                      # NHTSA API client
│   ├── parseListingUrl.ts            # CarGurus / Autotrader / Cars.com URL parser
│   ├── rankings.ts                   # Rankings logic with filtering
│   ├── vehicle-filters.ts            # Filter options for cascading vehicle selector
│   └── db.ts                         # Prisma client singleton
├── data/
│   └── issues.json                   # Legacy seed data (replaced by Google Sheets)
├── scripts/
│   ├── sync-from-sheets.js           # Google Sheets → Database sync script
│   └── seed.js                       # Legacy seed script (not used)
├── prisma/
│   └── schema.prisma
├── google-credentials.json           # Service account credentials (gitignored)
└── CLAUDE.md                         # This file
```

---

## Commands

```bash
pnpm dev             # Start dev server at localhost:3000
pnpm build           # Production build (automatically syncs Google Sheets first)
pnpm start           # Start production server
pnpm lint            # ESLint
pnpm typecheck       # tsc --noEmit
pnpm db:migrate      # prisma migrate dev
pnpm db:sync-sheets  # Manually sync from Google Sheets
pnpm db:studio       # Open Prisma Studio
```

Always run `pnpm typecheck && pnpm lint` before considering a task complete.

---

## Database Schema

### Vehicle
```
id, make, model, year_start, year_end, engine, categories (JSON array as string),
typical_used_price_usd, slug, image_url,
maint_oil_changes_usd, maint_tires_usd, maint_brakes_usd, maint_filters_usd,
maint_other_usd, maint_total_usd,
nhtsa_complaint_count, nhtsa_complaint_url,
critic_review_1_url, critic_review_1_source,
critic_review_2_url, critic_review_2_source,
critic_review_3_url, critic_review_3_source,
created_at
```

### Issue
```
id, vehicle_id (FK), component, title, description,
severity (1=low / 2=moderate / 3=high / 4=severe / 5=extreme),
prevalence_tier (Very Rare | Rare | Uncommon | Common | Very Common),
nhtsa_complaint_count (objective backing for prevalence),
mileage_onset_low, mileage_onset_high,
repair_cost_low_usd, repair_cost_high_usd,
source_type (nhtsa | forum | tsb | manual),
source_url, confidence (1–5),
created_at
```

### ScoreCache
```
id, vehicle_id (FK), mileage_bucket, score (0–100), grade (A–F),
est_5yr_cost_low, est_5yr_cost_high, computed_at
```

---

## Google Sheets Integration

### Current Setup (Active)

**Data Source:** Google Sheet with 646 vehicles and 3,194 issues
**Service Account:** `carscouters-sheets-reader@wpe-compass.iam.gserviceaccount.com`
**Credentials:** `google-credentials.json` (gitignored)
**Sheet ID:** `1TrYcqB1RLu_LiePhsbWF_waFFaOeNCtcFd5b6bbwtbA`

### Sheet Structure

**Tab 1: "Vehicles"** (Columns A-AH)

| Column | Field | Description |
|--------|-------|-------------|
| A | Make | Toyota, Honda, BMW, etc. |
| B | Model | Camry, Accord, 3 Series, etc. |
| C | Year Start | First year of this generation |
| D | Year End | Last year of this generation |
| E | Engine | Engine code/description (e.g., "2.5L 4-cyl") |
| F | Categories | Comma-separated: sedan, suv, truck, performance, luxury, ev |
| G | Typical Used Price USD | Average market price |
| H | Slug | URL-safe identifier (e.g., `toyota-camry-2018`) |
| I | Image URL | Direct link to vehicle image (auto-downloaded to `/public/images/vehicles/`) |
| J | Maintenance: Oil Changes USD | Annual oil change costs |
| K | Maintenance: Tires USD | Annual tire costs |
| L | Maintenance: Brakes USD | Annual brake costs |
| M | Maintenance: Filters USD | Annual filter costs |
| N | Maintenance: Other USD | Other annual maintenance |
| O | Maintenance: Total USD | Total annual maintenance |
| P | NHTSA Complaint Count | Total complaints for this vehicle |
| Q | NHTSA Complaint URL | Link to NHTSA complaints page |
| R-AB | *(Reserved for future use)* | |
| AC | Critic Review 1 URL | Link to first expert review |
| AD | Critic Review 1 Source | Publication name (e.g., "Motor Trend") |
| AE | Critic Review 2 URL | Link to second expert review |
| AF | Critic Review 2 Source | Publication name |
| AG | Critic Review 3 URL | Link to third expert review |
| AH | Critic Review 3 Source | Publication name |

**Key notes:**
- **Categories**: Use "performance" not "sports" to match spreadsheet data
- **Slug**: Must be unique, lowercase with hyphens (e.g., `toyota-camry-2018`)
- **Image URL**: Script auto-downloads images to `/public/images/vehicles/[slug].jpg`
- **Critic Reviews**: URLs should link directly to full review articles

**Tab 2+: "Issues-[Manufacturer]" (One tab per manufacturer)**

The sync script automatically detects all tabs starting with "Issues-" and syncs from all of them.

Current manufacturer tabs (33 total):
- Issues-Toyota
- Issues-Honda
- Issues-Ford
- Issues-Mazda
- Issues-Chevrolet
- Issues-BMW
- Issues-Tesla
- Issues-Porsche
- Issues-Nissan
- Issues-Mitsubishi
- Issues-Subaru
- Issues-Volkswagen
- Issues-Mercedes-Benz
- Issues-Audi
- Issues-Dodge
- Issues-Buick
- Issues-Chrysler
- Issues-Ferrari
- Issues-Genesis
- Issues-GMC
- Issues-Hyundai
- Issues-Jaguar
- Issues-Jeep
- Issues-Kia
- Issues-Land Rover
- Issues-Lexus
- Issues-Lincoln
- Issues-Maserati
- Issues-Alfa Romeo
- Issues-Cadillac
- Issues-Infiniti
- Issues-RAM
- Issues-Volvo

Each tab has the same structure:
| Vehicle Slug | Component | Title | Description | Severity | Mileage Onset Low | Mileage Onset High | Repair Cost Low USD | Repair Cost High USD | Source Type | Source URL | Confidence | Prevalence Tier | NHTSA Complaint Count |
|--------------|-----------|-------|-------------|----------|-------------------|-------------------|--------------------|--------------------|-------------|------------|------------|-----------------|----------------------|

- **Severity**: Accepts "Low"/"Moderate"/"High"/"Severe"/"Extreme" OR 1/2/3/4/5
  - 1 (Low): $1,000-$1,800, no cascading damage
  - 2 (Moderate): $1,800-$3,500, may cause secondary damage
  - 3 (High): $3,500-$6,000, safety concern or further damage
  - 4 (Severe): $6,000-$12,000, vehicle may become undriveable
  - 5 (Extreme): $12,000+, catastrophic failure
- **Confidence**: 1-5 scale (quality of research sources)
- **Source Type**: nhtsa, forum, tsb, manual
- **Prevalence Tier**: Very Rare | Rare | Uncommon | Common | Very Common (how frequently issue occurs)
- **NHTSA Complaint Count**: Objective number of NHTSA complaints for this issue (optional)

**Benefits of manufacturer-specific tabs:**
- ✅ Easier to navigate (find all Honda issues instantly)
- ✅ Faster to edit (smaller tabs load faster)
- ✅ Better organization (group related issues)
- ✅ Scales infinitely (add new manufacturers as needed)

**To add a new manufacturer:**
1. Create a new tab named "Issues-[Manufacturer]" (e.g., "Issues-Hyundai")
2. Copy the header row from any existing Issues tab
3. Add your issues
4. Run sync - the script will automatically detect and sync the new tab!

### Syncing Modes

**1. Manual Sync**
```bash
pnpm db:sync-sheets
```

**2. Pre-Build Sync (Currently Active)**
- Automatically runs before `pnpm build`
- Ensures production deployments have latest data
- Configured in `package.json` as `"prebuild"` script

**3. API Endpoint (Ready, Not Yet Active)**
- Endpoint: `/api/sync-sheets`
- Method: POST
- Auth: Bearer token in header
- Token: Set in `.env` as `SYNC_SECRET_TOKEN`

Test endpoint:
```bash
curl -X POST http://localhost:3000/api/sync-sheets \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Future: Google Apps Script Auto-Sync

### Why This is Better
- ✅ Real-time updates when you edit the sheet
- ✅ Scheduled syncs (hourly, daily, etc.)
- ✅ No server-side cron jobs needed
- ✅ Free (Google runs it)
- ✅ You control exactly when it syncs

### Setup Instructions

**Step 1: Create Google Apps Script**

1. Open your Google Sheet
2. Go to Extensions → Apps Script
3. Replace the default code with:

```javascript
// CarScouters Auto-Sync Script
// Triggers database sync when sheet is edited

const SYNC_URL = 'https://carscouters.com/api/sync-sheets';
const SYNC_TOKEN = 'cc8310097d35271f3489055db4aa8ac1c71d8cd4f13f8f4679c8c30ef74b4324';

function syncToCarScouters() {
  try {
    const response = UrlFetchApp.fetch(SYNC_URL, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + SYNC_TOKEN,
        'Content-Type': 'application/json'
      },
      muteHttpExceptions: true
    });

    const responseCode = response.getResponseCode();
    const responseText = response.getContentText();

    if (responseCode === 200) {
      Logger.log('✓ Sync successful: ' + responseText);
    } else {
      Logger.log('✗ Sync failed (' + responseCode + '): ' + responseText);
    }
  } catch (error) {
    Logger.log('✗ Sync error: ' + error.toString());
  }
}

// Optional: Add menu item for manual sync
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('CarScouters')
    .addItem('Sync to Website', 'syncToCarScouters')
    .addToUi();
}
```

**Step 2: Set Up Triggers**

1. In Apps Script editor, click the clock icon (Triggers)
2. Click "+ Add Trigger"

**Option A: On Edit (Real-time)**
- Function: `syncToCarScouters`
- Event source: From spreadsheet
- Event type: On edit
- ⚠️ Warning: This syncs on EVERY edit (can be slow)

**Option B: Time-driven (Scheduled)**
- Function: `syncToCarScouters`
- Event source: Time-driven
- Type of time based trigger: Hour timer / Day timer
- Select hour/time interval

**Option C: Manual Only**
- Just use the menu item: CarScouters → Sync to Website

**Step 3: Test It**

1. Save the script
2. Click Run → syncToCarScouters
3. Authorize the script (first time only)
4. Check execution log for success

**Step 4: Disable Pre-Build Sync (Optional)**

Once Google Apps Script is working, you can remove the `prebuild` script:

```json
// package.json
"scripts": {
  "build": "next build",
  // Remove: "prebuild": "node scripts/sync-from-sheets.js",
}
```

---

## Scoring Algorithm

See `lib/scoring.ts` for full implementation. The algorithm starts at 100 points and applies penalties.

### Penalty Factors

**1. NHTSA Recall Penalty**
- Recalls ≤ 3: 5 points each
- Recalls > 3: Logarithmic scaling with diminishing returns

**2. NHTSA Complaint Penalty**
- Normalized per 10,000 units sold × 2 (capped at 20 points)

**3. Issue Severity × Prevalence Penalty**
- Each issue contributes: `Confidence × Severity Weight × Prevalence Multiplier`

**Severity Weights (5-Tier System):**
- 1 (Low): 0.8× — $1,000-$1,800, no cascading damage
- 2 (Moderate): 2× — $1,800-$3,500, may cause secondary damage
- 3 (High): 4× — $3,500-$6,000, further damage or safety concern
- 4 (Severe): 7× — $6,000-$12,000, vehicle may become undriveable
- 5 (Extreme): 10× — $12,000+, catastrophic failure

**Prevalence Multipliers:**
- Very Rare: 0.2×
- Rare: 0.4×
- Uncommon: 1×
- Common: 1.2×
- Very Common: 1.4×

**4. Repair Cost Adjustment**
- Average repair cost < $800: 0.85× penalty (reward)
- $800-$1,500: 0.85-1.0× (linear scale)
- $1,500-$2,500: 1.0-1.1× (linear scale)
- > $2,500: 1.1-1.2× (penalty increases with cost)

**5. Mileage Proximity Penalty**
- Issues near current mileage are more concerning
- Proximity factor decreases over 50,000 miles

### Grade Scale
- A: 85–100
- B: 70–84
- C: 55–69
- D: 40–54
- F: 0–39

**Important:** The warranty affiliate CTA (`WarrantyCTA`) must ONLY render when `grade === 'D' || grade === 'F'`. Never show it on A, B, or C grades.

---

## NHTSA API

Free, no key required. Base URL: `https://api.nhtsa.gov`

Key endpoints used in `lib/nhtsa.ts`:
- `GET /complaints/complaintsByVehicle?make=&model=&modelYear=`
- `GET /recalls/recallsByVehicle?make=&model=&modelYear=`

Always handle network errors gracefully — if NHTSA is down, fall back to DB-only scoring.

---

## Environment Variables

```
DATABASE_URL=                      # Postgres connection string (Neon in prod, SQLite in dev)
NHTSA_BASE_URL=https://api.nhtsa.gov
GOOGLE_APPLICATION_CREDENTIALS=    # Path to service account JSON
GOOGLE_SHEET_ID=                   # Your Google Sheet ID
SYNC_SECRET_TOKEN=                 # Random token for /api/sync-sheets endpoint
```

Never commit `.env`. Never log environment variables.

---

## Production Hosting

### Next.js App
**Hosted at:** WP Engine (free tier)

### Database Options

**Recommended: Neon (Serverless PostgreSQL)**
- **Free tier**: 0.5GB storage, 3GB data transfer/month
- Serverless PostgreSQL, auto-scales to zero when inactive
- Built for serverless Next.js apps, very fast
- Current data size (~650 vehicles, ~3,500 issues) fits easily
- Best for edge computing and serverless deployments
- **Setup**: Create database → Copy connection string to `DATABASE_URL`

**Alternative Options:**

**Supabase**
- **Free tier**: 500MB database, 2GB bandwidth/month
- PostgreSQL with extras (auth, storage, realtime)
- Good dashboard for viewing/managing data
- Slightly more features than needed, but solid

**PlanetScale**
- **Free tier**: 5GB storage, 1 billion row reads/month
- MySQL-based (requires Prisma adapter change from PostgreSQL)
- Very generous free tier
- Less ideal since project uses PostgreSQL syntax

---

## Deployment Checklist

Before deploying to production:

1. ✅ **Set up production database** (recommended: Neon)
   - Create database account and new database
   - Copy connection string for `DATABASE_URL`

2. ✅ **Configure environment variables** at WP Engine:
   - `DATABASE_URL` - Production Postgres connection string (from Neon)
   - `GOOGLE_APPLICATION_CREDENTIALS` - Path to credentials or base64 encoded JSON
   - `GOOGLE_SHEET_ID` - Your Google Sheet ID
   - `SYNC_SECRET_TOKEN` - Random token for sync API endpoint
   - `NHTSA_BASE_URL` - https://api.nhtsa.gov

3. ✅ **Upload Google credentials**:
   - Upload `google-credentials.json` to WP Engine securely
   - Or base64 encode and store in environment variable

4. ✅ **Run database migrations**:
   - `npx prisma migrate deploy` (creates tables in production DB)

5. ✅ **Set up data sync schedule**:
   - Option A: WP Engine cron job to run `pnpm db:sync-sheets` daily
   - Option B: GitHub Actions scheduled workflow to call `/api/sync-sheets`
   - Option C: Google Apps Script trigger (see Google Sheets Integration section)

6. ✅ **Pre-deployment checks**:
   - Run `pnpm typecheck && pnpm lint`
   - Test Google Sheets sync locally: `pnpm db:sync-sheets`
   - Verify rankings page shows all vehicles: `/rankings`

7. ✅ **Deploy to WP Engine**

8. ✅ **Post-deployment verification**:
   - Test site loads correctly
   - Verify database connection works
   - Check that vehicle data displays
   - Run initial sync if database is empty

---

## API Endpoints

### GET `/api/vehicles`
Fetch all vehicles for vehicle selector dropdowns.

**Response:**
```json
[
  {
    "id": "...",
    "make": "Toyota",
    "model": "Camry",
    "yearStart": 2018,
    "yearEnd": 2022,
    "slug": "toyota-camry-2018",
    ...
  }
]
```

### GET `/api/vehicle/[slug]`
Fetch a single vehicle with all its data including issues and critic reviews.

**Example:** `/api/vehicle/toyota-camry-2018`

**Response:**
```json
{
  "id": "...",
  "make": "Toyota",
  "model": "Camry",
  "yearStart": 2018,
  "yearEnd": 2022,
  "engine": "2.5L 4-cyl",
  "slug": "toyota-camry-2018",
  "imageUrl": "/images/vehicles/toyota-camry-2018.jpg",
  "nhtsaComplaintCount": 703,
  "nhtsaComplaintUrl": "https://...",
  "criticReview1Url": "https://...",
  "criticReview1Source": "Motor Trend",
  "criticReview2Url": "https://...",
  "criticReview2Source": "Car and Driver",
  "criticReview3Url": "https://...",
  "criticReview3Source": "Consumer Reports",
  "issues": [
    {
      "id": "...",
      "component": "TRANSMISSION",
      "title": "8-Speed Automatic Transmission Failure",
      "severity": 4,
      "repairCostLowUsd": 9000,
      ...
    }
  ]
}
```

**Use case:** Client components that need to fetch vehicle data dynamically (e.g., test pages, interactive tools).

### POST `/api/sync-sheets`
Trigger manual sync from Google Sheets to database.

**Auth:** Requires `Authorization: Bearer [SYNC_SECRET_TOKEN]` header

**Response:**
```json
{ "success": true, "message": "Sync completed" }
```

---

## Key Files to Read for Specific Tasks

- **Building the scoring engine** → `lib/scoring.ts` + Google Sheet
- **Adding a new vehicle** → Edit Google Sheet + run `pnpm db:sync-sheets`
- **Changing the URL parser** → `lib/parseListingUrl.ts`
- **Modifying the results display** → `components/ScoreCard.tsx`
- **Modifying the rankings page** → `app/rankings/page.tsx` + `components/RankCard.tsx`
- **Adding API endpoints** → `app/api/*/route.ts`

---

## Gotchas

- The `typical_used_price_usd` field is used for budget filtering. If null, vehicle won't appear in budget-filtered views.
- Vehicle `slug` must be URL-safe and unique. Format: `{make}-{model}-{year_start}` (all lowercase, hyphens).
- NHTSA complaint counts are raw numbers — must be normalized by sales volume before scoring.
- The `categories` field is stored as JSON array string in SQLite (`["sedan","luxury"]`). Prisma handles serialization.
- SEO pages at `/vehicles/[slug]` are statically generated at build time via `generateStaticParams`.
- **Severity in Google Sheets** accepts both text ("Low"/"Moderate"/"High"/"Severe"/"Extreme") and numbers (1/2/3/4/5).
- **All filters persist in URL** — search, category, budget, sort, make, model, yearStart, yearEnd. This enables browser back button to work correctly.
- **Vehicle selector is cascading** — selecting a make enables model dropdown, selecting model enables year dropdowns. Only shows vehicles with data.
- **Vehicles with 0 issues are hidden** from rankings to prevent misleading A+ grades for cars with no data.
- **BackButton component uses browser history** — not a hardcoded `/rankings` link, so it preserves filter state when navigating back.
- **Critic reviews are optional** — vehicles without review URLs will fall back to placeholder content in UI.
- **Image URLs auto-download** — sync script downloads images from URLs to `/public/images/vehicles/` and stores local path in database.

---

## Common Workflows

### Add New Vehicles
1. Edit Google Sheet → Add rows to "Vehicles" tab
2. Run `pnpm db:sync-sheets`
3. Check `/rankings` to verify

### Add Issues to Existing Vehicles
1. Edit Google Sheet → Add rows to appropriate "Issues-[Manufacturer]" tab
2. Use existing vehicle slug in first column
3. Run `pnpm db:sync-sheets`
4. Visit `/vehicles/{slug}` to verify

### Add Critic Reviews to Vehicles
1. Edit Google Sheet → Vehicles tab
2. Add URLs to columns AC, AE, AG (Critic Review 1/2/3 URL)
3. Add source names to columns AD, AF, AH (e.g., "Motor Trend", "Car and Driver")
4. Run `pnpm db:sync-sheets`
5. Reviews will appear in "Expert Analysis" section on vehicle pages

**Fetching critic reviews in client components:**
```typescript
const [reviews, setReviews] = useState([])

useEffect(() => {
  fetch('/api/vehicle/toyota-camry-2018')
    .then(res => res.json())
    .then(data => {
      const reviews = []
      if (data.criticReview1Url && data.criticReview1Source) {
        reviews.push({
          id: 1,
          title: `${data.make} ${data.model} Review`,
          publication: data.criticReview1Source,
          url: data.criticReview1Url
        })
      }
      // Repeat for review 2 and 3...
      setReviews(reviews)
    })
}, [])
```

### Update Design/Styling
- Colors → `tailwind.config.ts`
- Fonts → `app/layout.tsx`
- Components → `components/*.tsx`
- Global styles → `app/globals.css`

### Test Locally
```bash
pnpm dev                  # Start dev server
pnpm db:sync-sheets       # Pull latest Google Sheet data
pnpm typecheck            # Check for TypeScript errors
pnpm lint                 # Check for linting issues
```

---

## Saved Components (For Future Use)

### Depreciation Chart Section

**Status:** Hidden from test Camry page until real depreciation data is available.

**Location:** `/app/test/camry/page.tsx` (commented out)

**Full Code:**
```tsx
{/* Depreciation */}
<section id="depreciation" className="scroll-mt-32">
  <h2 className="text-4xl font-bold text-gray-900 mb-8" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>Value Retention</h2>

  <div className="bg-[#F0FDF4] rounded-2xl p-8 border-2 border-black" style={{ boxShadow: '4px 4px 0px #000' }}>
    <div className="text-center mb-8">
      <h3 className="text-2xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>% of Original Value Retained</h3>
      <p className="text-sm text-gray-600">Over 5-year ownership period</p>
    </div>

    {/* Simplified Graph */}
    <div className="relative mb-8 bg-white rounded-xl p-8 border-2 border-gray-200">
      <div className="flex gap-6">
        {/* Y-axis labels */}
        <div className="flex flex-col justify-between text-xs font-semibold text-gray-600 py-2" style={{ minWidth: '3rem' }}>
          <span>100%</span>
          <span>75%</span>
          <span>50%</span>
          <span>25%</span>
          <span>0%</span>
        </div>

        {/* Chart area */}
        <div className="flex-1 relative" style={{ height: '320px' }}>
          <svg className="w-full h-full" viewBox="0 0 500 400" preserveAspectRatio="xMidYMid meet">
            {/* Grid lines */}
            <line x1="0" y1="0" x2="500" y2="0" stroke="#F3F4F6" strokeWidth="2"/>
            <line x1="0" y1="100" x2="500" y2="100" stroke="#F3F4F6" strokeWidth="2"/>
            <line x1="0" y1="200" x2="500" y2="200" stroke="#F3F4F6" strokeWidth="2"/>
            <line x1="0" y1="300" x2="500" y2="300" stroke="#F3F4F6" strokeWidth="2"/>
            <line x1="0" y1="400" x2="500" y2="400" stroke="#F3F4F6" strokeWidth="2"/>

            {/* Class Average line (dashed) - 48% retained = 52% depreciation */}
            <polyline
              points="0,0 100,86.7 200,143.3 300,176.7 400,193.3 500,206.7"
              fill="none"
              stroke="#D1D5DB"
              strokeWidth="4"
              strokeDasharray="12,12"
            />

            {/* Camry line (solid) - 62% retained = 38% depreciation */}
            <polyline
              points="0,0 100,56.7 200,103.3 300,126.7 400,140 500,153.3"
              fill="none"
              stroke="#10B981"
              strokeWidth="5"
            />

            {/* Data points for Camry */}
            <circle cx="0" cy="0" r="6" fill="#10B981" stroke="#065F46" strokeWidth="2"/>
            <circle cx="100" cy="56.7" r="6" fill="#10B981" stroke="#065F46" strokeWidth="2"/>
            <circle cx="200" cy="103.3" r="6" fill="#10B981" stroke="#065F46" strokeWidth="2"/>
            <circle cx="300" cy="126.7" r="6" fill="#10B981" stroke="#065F46" strokeWidth="2"/>
            <circle cx="400" cy="140" r="6" fill="#10B981" stroke="#065F46" strokeWidth="2"/>
            <circle cx="500" cy="153.3" r="6" fill="#10B981" stroke="#065F46" strokeWidth="2"/>
          </svg>

          {/* X-axis labels */}
          <div className="absolute -bottom-8 left-0 right-0 flex justify-between text-xs font-bold text-gray-600">
            <span>New</span>
            <span>1yr</span>
            <span>2yr</span>
            <span>3yr</span>
            <span>4yr</span>
            <span>5yr</span>
          </div>
        </div>
      </div>
    </div>

    {/* Legend */}
    <div className="flex items-center justify-center gap-8 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-12 h-1 bg-[#10B981] rounded"></div>
        <span className="text-sm font-bold text-gray-700">Camry (62%)</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="w-12 h-1 bg-gray-400 rounded" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #D1D5DB 0, #D1D5DB 8px, transparent 8px, transparent 16px)' }}></div>
        <span className="text-sm text-gray-600">Average (48%)</span>
      </div>
    </div>

    {/* Value Table */}
    <div className="pt-6 border-t-2 border-gray-200">
      <div className="grid grid-cols-6 gap-3 text-center">
        <div className="bg-white rounded-lg p-3 border border-gray-200">
          <div className="text-xs text-gray-500 mb-1 font-bold">New</div>
          <div className="text-sm font-bold text-gray-900">$26k</div>
        </div>
        <div className="bg-white rounded-lg p-3 border border-gray-200">
          <div className="text-xs text-gray-500 mb-1 font-bold">1yr</div>
          <div className="text-sm font-bold text-gray-900">$22k</div>
        </div>
        <div className="bg-white rounded-lg p-3 border border-gray-200">
          <div className="text-xs text-gray-500 mb-1 font-bold">2yr</div>
          <div className="text-sm font-bold text-gray-900">$19k</div>
        </div>
        <div className="bg-white rounded-lg p-3 border border-gray-200">
          <div className="text-xs text-gray-500 mb-1 font-bold">3yr</div>
          <div className="text-sm font-bold text-gray-900">$18k</div>
        </div>
        <div className="bg-white rounded-lg p-3 border border-gray-200">
          <div className="text-xs text-gray-500 mb-1 font-bold">4yr</div>
          <div className="text-sm font-bold text-gray-900">$17k</div>
        </div>
        <div className="bg-white rounded-lg p-3 border border-gray-200">
          <div className="text-xs text-gray-500 mb-1 font-bold">5yr</div>
          <div className="text-sm font-bold text-gray-900">$16k</div>
        </div>
      </div>
    </div>
  </div>
</section>
```

**To Re-enable:**
1. Replace the commented section in `/app/test/camry/page.tsx` with the code above
2. Update the data points with real depreciation data
3. Adjust colors and styling as needed

**Data Needed:**
- Year-by-year depreciation percentages for each vehicle
- Comparison to class average depreciation
- Current market values at each year milestone

---

## Future Improvements

- [ ] Set up Google Apps Script triggers for auto-sync
- [ ] Migrate to Postgres for production
- [ ] Add actual NHTSA API integration (currently mocked)
- [ ] **Owner Reviews Database** — Implement backend for ReviewSection component (currently dummy data)
  - Prisma schema for reviews (user_name, rating, title, content, verified, vehicle_id)
  - API routes for submitting and fetching reviews
  - Moderation system for review approval
  - Aggregate review scores (average star rating) displayed on vehicle pages
- [ ] **Maintenance Cost Data** — Replace dummy $1,000/year with real data
  - Research typical maintenance schedules per vehicle
  - Add maintenance cost field to database
  - Pull from reliable sources (Edmunds, RepairPal, etc.)
- [ ] Add user accounts / saved searches
- [ ] Add email alerts for new issues on watched vehicles
- [x] ~~Add comparison tool (compare 2-3 vehicles side-by-side)~~ ✅ **DONE** — Comparison page + flyout implemented
- [ ] Add VIN decoder integration
- [ ] Add more data sources (Edmunds, Consumer Reports, etc.)
- [ ] **Enhanced vehicle selector** — Add autocomplete/typeahead for faster searching
- [ ] Replace image placeholders with actual vehicle photos
- [ ] Add real vehicle descriptions (currently lorem ipsum)

---

## Recent Updates (2026-04-22)

### 5-Tier Severity System
- Upgraded from 3-tier to 5-tier severity scale (Low/Moderate/High/Severe/Extreme)
- Severity now reflects consequence + cost (not just cost)
- Updated all 2,720 issues across 28 manufacturer sheets
- New severity weights: 0.8×, 2×, 4×, 7×, 10× (previously 1×, 2×, 3×)

### Prevalence Tier System
- Added 5-level prevalence tracking: Very Rare → Very Common
- Separates issue frequency from severity
- Prevalence multipliers: 0.2×, 0.4×, 1×, 1.2×, 1.4×
- Backed by objective NHTSA complaint counts where available

### URL-Based Filter Persistence
- All filters now persist in URL query params
- Browser back button works correctly
- Shareable/bookmarkable filtered views
- Filters: search, category, budget, sort, make, model, yearStart, yearEnd

### Cascading Vehicle Selector
- Make → Model → Year Start → Year End dropdowns
- Only shows options where we have data (no invalid selections possible)
- Prevents selecting non-existent combinations like "1975 Toyota Camry"
- "Clear Selection" button to reset all vehicle filters

### Owner Reviews (UI Only)
- Star rating system (1-5 stars)
- Review submission form
- Verified owner badges
- Average rating display
- Ready for backend implementation (currently dummy data)

### Methodology Page
- `/about/methodology` explains data collection process
- Documents 5-tier severity scale with examples
- Shows prevalence tier system
- Explains full scoring algorithm with weights
- Establishes transparency for "Trustpilot for cars" vision

---

## Recent Updates (2026-04-24)

### Complete Design System Overhaul
- **Changed from warm/organic to modern CarGurus-inspired design**
- Switched typography from Bebas Neue + DM Sans to Inter (single modern sans-serif)
- Updated color scheme to CarGurus brand colors (Red #FF3333, Blue #0099FF)
- Added noise texture background for subtle depth
- Replaced gradient logo box with text-only logo ("Car" + blue "Scouters")
- Removed search bar from header navigation for cleaner look

### Vehicle Detail Pages - Compact Layout
- Reduced from hero-style to compact header layout
- Made sidebar sticky (reliability breakdown, user score, maintenance costs always visible)
- Added **MaintenanceCostCard** component with cost breakdown (dummy data for now)
- Significantly reduced spacing/padding throughout (py-12 → py-6, p-6 → p-4)
- Reduced heading sizes for better information density
- Added "Add to Compare" button to vehicle pages
- Fixed BackButton visibility (was white text on white background)

### Rankings Page Redesign
- **Default view: "Top 3 per Category"** (Sedans, SUVs, Trucks, Performance, Luxury, Electric)
- Created new **RankingCard** component matching comparison page style:
  - Image placeholder at top
  - Short excerpt (lorem ipsum for now)
  - Shows all three scores: Reliability, User Score (4.5 dummy), Maintenance/yr ($1,000 dummy)
  - Rank badge (#1, #2, #3) in top-left corner
  - "View Full Details" and "Add to Compare" buttons
- Sidebar filters still available - when filters applied, switches to paginated filtered view
- All cards use new design (replaced old RankCard everywhere)
- Filters persist in URL for shareable/bookmarkable views

### Comparison Page
- Created full comparison page at `/compare`
- 4-box grid layout (2x2 on mobile, 4 columns on desktop)
- Empty slots show "Click to add car to comparison" with hover effects
- Modal vehicle selector (Make → Model → Year) for adding vehicles
- CompareCard component with all metrics visible
- URL-based state (`?vehicles=slug1,slug2,slug3`)
- All "View Full Details" buttons align at bottom (flexbox layout)

### Comparison Flyout (New Feature)
- **Floating tab on right side** of all pages except homepage
- Shows "Compare (X)" with count of selected vehicles
- Flyout panel slides in from right with 4-box grid
- **Add vehicles two ways:**
  1. Click "Add to Compare" button on any vehicle card/page
  2. Click empty slot in flyout to open selector modal
- Persists selections in localStorage across page loads
- Custom event system (`comparison-updated`) keeps UI in sync
- "Compare X Vehicles" button navigates to comparison page
- Max 4 vehicles with alerts for duplicates/over-limit
- Light gray header background to differentiate from nav menu

### API Endpoints
- Created `/api/vehicles` endpoint for fetching all vehicles (used by comparison flyout)
- Returns vehicles sorted by make/model/year for selector modals

### Component Updates
- **RankingCard**: New card design with image/excerpt/all scores
- **CompareCard**: Similar to RankingCard but with remove button
- **ComparisonFlyout**: Main flyout component with state management
- **VehicleSelectorModal**: Reusable modal for vehicle selection
- **AddToCompareButton**: Reusable button component
- **LayoutWithComparison**: Wrapper to add flyout to all pages except home
- **useAddToComparison**: Hook for adding vehicles from anywhere

### Design Consistency
- All vehicle cards now use same design pattern (image, excerpt, 3 scores)
- Consistent spacing and shadows throughout
- Sticky sidebars on vehicle detail pages
- Equal-height cards with aligned buttons using flexbox
- Compact information density across all pages

---

## Recent Updates (2026-05-02)

### Rotten Tomatoes-Style Vehicle Detail Pages (Prototype)

**Context:** Pivoted from repair cost predictions to Rotten Tomatoes-inspired aggregated review system. Original repair data was unreliable, so we're leaning into the "Trustpilot for cars" vision with dual scoring and review aggregation.

**File Location:** `/app/test/camry/page.tsx` (prototype for 2018-2023 Toyota Camry)

### New Page Architecture

**Structure Flow:**
1. **Hero Section** (400px, parallax scrolling background)
2. **Quick Stats Bar** (Tier 1 data: Years, Body, MPG, Seating, Price)
3. **CarScouters Certified Badge** (for vehicles scoring 85+ in both metrics)
4. **Dual Score Cards** (Critics Score + Community Score, horizontal compact layout)
5. **The Verdict** (Pros/Cons section with visual checkmarks/X icons)
6. **AI Overview** (Consensus paragraph generated from professional reviews)
7. **Tabbed Reviews Interface** (Expert Analysis vs Community Discussions)
8. **Reliability Breakdown** (existing issue cards)
9. **Depreciation Graph** (SVG line chart: Camry vs Class Average)
10. **Similar Cars** (with prominent dual scores visible)
11. **For Sale Listings** (integration point for dealer inventory)
12. **Video Reviews** (YouTube embeds with view-based filters)

### Dual Scoring System

**Critics Score (0-100):**
- Aggregated from professional automotive publications
- Sources: Consumer Reports, JD Power, Motor Trend, Car and Driver, Edmunds, etc.
- Tier 1 reviews weighted 1.5x (Consumer Reports, JD Power)
- Tier 2 reviews weighted 1.0x (other outlets)
- Primary metric displayed prominently

**Owner Score (0-100) - Coming Soon:**
- Will aggregate owner experiences from Reddit, forums, and discussions
- Phase 1: Reddit comment/thread scraping (planned)
- Phase 2: VIN-verified user submissions (future)
- Phase 3: Real-time review updates (future)
- Currently showing dummy data (75) as placeholder
- Will emphasize real-world ownership experience

### CarScouters Certified Badge

**Criteria:** Vehicle must score 85+ in BOTH Critics and Community scores

**Visual Design:**
- Gold gradient badge (amber-500 to yellow-500)
- Star icon with "CarScouters Certified" text
- Prominent placement above score cards
- Signals exceptional reliability across both expert and owner data

### The Verdict Section

**Purpose:** Quick at-a-glance pros/cons summary

**Structure:**
- Two-column grid (Pros | Cons)
- Pros: Green checkmark icon + bulleted list
- Cons: Gray X icon + bulleted list
- Bordered card to emphasize importance
- Positioned after scores, before deep-dive content

**Example Pros:**
- Exceptional reliability and build quality
- Strong resale value retention (62% at 5 years)
- Smooth and quiet ride quality
- Excellent fuel economy (28-32 MPG combined)

**Example Cons:**
- Conservative styling may feel dated
- Infotainment system lags behind competitors
- Less engaging driving dynamics than rivals

### AI Overview (Beta)

**Purpose:** Single-paragraph consensus from 47+ professional reviews

**Visual Design:**
- Gradient background (blue-50 to purple-50)
- Lightbulb icon in gradient circle
- "Beta" badge to manage expectations
- Source attribution footer listing review count and publications

**Example:**
> "The 2018-2023 Toyota Camry earns near-universal praise for its reliability, fuel efficiency, and spacious interior. Reviewers consistently highlight its refined ride quality and strong value retention. While some critics note the handling lacks the sportiness of rivals like the Honda Accord, the Camry's proven dependability and low ownership costs make it a top choice for practical buyers."

**Data Source:** Manual curation initially → future AI summarization of scraped reviews

### Tabbed Reviews Interface

**Problem Solved:** Original design stacked Expert Analysis + Community Discussions vertically, taking too much space

**Solution:** Tab pattern with counts
- Tab 1: "Expert Analysis (47)" - Links to full automotive publication reviews
- Tab 2: "Community Discussions (1,247)" - Reddit-style discussion cards
- Default to Expert Analysis tab
- Active tab shows blue underline indicator
- Cuts vertical space roughly in half

**Expert Analysis Tab:**
- Article cards linking to Motor Trend, Car and Driver, etc.
- Shows publication name, date, headline
- Hover effect with blue border

**Community Discussions Tab:**
- Reddit-style cards with upvotes, comment counts
- Username, subreddit, timestamp
- Discussion preview with "Read full discussion" link

### Quick Stats Prominence (Tier 1 Data)

**Moved from sidebar to top of page** - users need to verify basic fit before diving into scores

**5 Key Stats (horizontal card strip):**
1. **Years:** 2018-2023
2. **Body Style:** Mid-size Sedan
3. **Fuel Economy:** 28-32 MPG combined
4. **Seating Capacity:** 5 passengers
5. **Typical Price:** $18,000-$28,000

**Design:** Grid layout (2 cols mobile, 5 cols desktop), centered text, subtle borders

### Depreciation Line Graph

**Purpose:** Visualize value retention vs class average

**Data Visualization:**
- SVG line chart (polyline elements)
- Two lines: Camry (solid blue) vs Class Average (dashed gray)
- 6 data points (0, 1, 2, 3, 4, 5 years)
- Y-axis shows depreciation percentage
- Dots at each data point for clarity

**Example Data:**
- Camry retains 62% of value at 5 years
- Class average retains 48% at 5 years
- Legend below chart with color coding

**Visual Impact:** Makes value retention story immediately clear vs bar charts

### Enhanced Similar Cars Section

**Problem:** Original design didn't show scores prominently enough

**Solution:** Dedicated score box within each card
- Image placeholder at top
- Vehicle name + hover effect
- **Score box (new):**
  - Critics Score: Grade badge + number (e.g., A 87)
  - Community Score: Number only (e.g., 85)
  - Gray background to visually separate from content
  - Both scores visible without interaction
- "Compare Details →" button

**Cars Shown:**
- 2018-2023 Honda Accord (87 Critics, 84 Community)
- 2019-2024 Mazda6 (84 Critics, 81 Community)
- 2017-2022 Nissan Altima (76 Critics, 73 Community)

### Sticky Nav Takeover

**Trigger:** Scroll position > 400px (when hero exits viewport)

**Appears at:** Fixed position below main header (top-16)

**Contains:**
- Vehicle name: "2018-2023 Toyota Camry"
- Jump links: Reviews · Reliability · Issues · Depreciation · Similar · For Sale
- Certified badge (if applicable)
- Both scores visible (Critics 88, Community 91)

**Purpose:** Context never lost while scrolling long page

### Parallax Hero Effect

**Implementation:**
```typescript
const [scrollY, setScrollY] = useState(0)

useEffect(() => {
  const handleScroll = () => setScrollY(window.scrollY)
  window.addEventListener('scroll', handleScroll)
  return () => window.removeEventListener('scroll', handleScroll)
}, [])

// Applied to hero background
style={{ transform: `translateY(${scrollY * 0.5}px)` }}
```

**Effect:** Background moves at 50% scroll speed, creating depth

### Community Score Aggregation Strategy

**Phase 1: Scraping (Current)**
- CarComplaints.com ratings and complaint patterns
- Reddit r/cars, r/whatcarshouldIbuy discussions
- NHTSA complaint database
- Normalized into 0-100 score

**Phase 2: VIN-Verified Reviews (Planned)**
- Users submit reviews with VIN verification
- Prevents fake/spam reviews
- Verified owner badge on submissions
- Weight verified reviews higher in aggregation

**Phase 3: Real-Time Updates (Future)**
- Live score updates as new reviews come in
- Trend indicators (↑ improving / ↓ declining / → stable)
- Review velocity tracking

### Technical Implementation Details

**State Management:**
```typescript
const [scrollY, setScrollY] = useState(0)
const [heroCollapsed, setHeroCollapsed] = useState(false)
const [activeReviewTab, setActiveReviewTab] = useState<'expert' | 'community'>('expert')
```

**Scroll Threshold Logic:**
```typescript
useEffect(() => {
  const handleScroll = () => {
    const scrollPosition = window.scrollY
    setScrollY(scrollPosition)
    setHeroCollapsed(scrollPosition > 400)
  }
  window.addEventListener('scroll', handleScroll)
  return () => window.removeEventListener('scroll', handleScroll)
}, [])
```

**Tab Switching:**
```typescript
<button onClick={() => setActiveReviewTab('expert')}>
  <span>Expert Analysis</span>
  <span className="ml-2 text-xs">(47)</span>
  {activeReviewTab === 'expert' && (
    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-blue" />
  )}
</button>
```

**SVG Line Graph:**
```typescript
<svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
  {/* Class Average - dashed line */}
  <polyline
    points="0,0 20,56 40,88 60,104 80,112 100,120"
    fill="none"
    stroke="#D1D5DB"
    strokeWidth="2"
    strokeDasharray="5,5"
  />
  {/* Camry - solid line */}
  <polyline
    points="0,0 20,36 40,58 60,66 80,72 100,76"
    fill="none"
    stroke="#5B7C99"
    strokeWidth="3"
  />
  {/* Data point circles */}
  <circle cx="0" cy="0" r="4" fill="#5B7C99" />
  {/* ... more circles */}
</svg>
```

### Dummy Data Arrays

**Review Videos:**
```typescript
const reviewVideos = [
  { id: 1, title: 'Long Term Review', channel: 'Throttle House', views: '1.2M' },
  // 5 total videos
]
```

**Article Reviews:**
```typescript
const articleReviews = [
  {
    id: 1,
    title: '2023 Toyota Camry Review: Still the Midsize Sedan Benchmark',
    publication: 'Motor Trend',
    date: 'Mar 15, 2024',
    url: '#'
  },
  // 5 total articles
]
```

**Similar Cars:**
```typescript
const similarCars = [
  { name: '2018–2023 Honda Accord', score: 87, grade: 'A' },
  { name: '2019–2024 Mazda6', score: 84, grade: 'A' },
  { name: '2017–2022 Nissan Altima', score: 76, grade: 'B' },
]
```

### CSS Utilities Added

```css
/* app/globals.css */
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
```

### Next Steps for Production

**To roll out to all vehicles:**
1. Migrate `/app/test/camry/page.tsx` → `/app/vehicles/[slug]/page.tsx`
2. Replace dummy data with real API/database queries
3. Implement Community Score aggregation (Phase 1: scraping)
4. Add real depreciation data (not dummy percentages)
5. Integrate actual YouTube API for video reviews
6. Build AI summarization pipeline for "AI Overview"
7. Create admin interface for curating expert review links
8. Set up VIN verification system for user reviews

**Data Requirements:**
- Professional review links (Motor Trend, Car and Driver, etc.)
- Community discussion scraping pipeline
- Depreciation data source (Kelley Blue Book, Edmunds)
- YouTube API integration
- AI summarization service (OpenAI/Claude API)

---

## Design Evolution History

### May 2026 - Road & Track Style (Current)
- **Removed:** Brutalist borders, polaroids, handwritten notes, chunky shadows
- **Added:** Large hero images (500-600px), subtle shadows, clean circles
- **Philosophy:** Photo-first, automotive magazine aesthetic
- **Inspiration:** Road & Track, Motor Trend, professional car journalism

### May 2026 - Neubrutalist Design (Deprecated)
- **Style:** Mature neubrutalism with selective decoration
- **Elements:** 2px black borders, 4px drop shadows, polaroid photos
- **Replaced by:** Current Road & Track aesthetic
- **Reason:** Too playful/cartoony for professional automotive reviews

---

## Recent Updates (2026-05-02 Late PM) - Critic Review Integration

### Expert Review Links from Google Sheets
- Added 6 new fields to Vehicle schema for critic reviews
- Columns AC-AH in Google Sheets now store expert review URLs and sources
- Created `/api/vehicle/[slug]` endpoint to fetch individual vehicle data
- Updated sync script to pull critic review data (range: A2:AH)
- Test Camry page now dynamically fetches and displays real critic reviews
- Fallback to placeholder reviews if database has no review URLs

### Database Schema Updates
```sql
-- New fields added:
critic_review_1_url, critic_review_1_source
critic_review_2_url, critic_review_2_source
critic_review_3_url, critic_review_3_source
```

### How to Add Critic Reviews
1. Open Google Sheet → Vehicles tab
2. Add review URLs to columns AC, AE, AG
3. Add publication names to columns AD, AF, AH (e.g., "Motor Trend")
4. Run `pnpm db:sync-sheets`
5. Reviews appear in "Expert Analysis" tab on vehicle pages

### Current Stats (Post-Sync)
- **646 vehicles** (up from 602)
- **3,194 issues** (up from 2,720)
- **33 manufacturer tabs** (up from 28)
- New manufacturers: Alfa Romeo, Cadillac, Infiniti, RAM, Volvo

---

## Recent Updates (2026-05-07) - Review Extraction & Year Filtering

### Review Data Pipeline
- **Fetched 3,808 new reviews** from web scraping pipeline
- Reviews stored in `data/merged_by_vehicle.json`
- Source data pending AI extraction (Haiku processing)

### Review Year Extraction Script
**File:** `/scripts/add-review-years.js`

- Extracts model year from review text using regex `/\b(20\d{2})\b/g`
- Scans excerpt, pros, and cons for year mentions
- Falls back to vehicle's `year_start` if no year found
- Adds `review_year` field to reviews

**Results:**
- Processed **10,025 reviews**
- **14% extracted** year from text
- **86% fallback** to generation year_start

### Generation-Based Review Filtering

**Problem Solved:** Reviews from different generations appearing on wrong vehicle pages (e.g., 2012 Camry review showing on 2018-2023 Camry page)

**Solution:** Filter reviews by generation year range

**Implementation:** Updated filtering in:
- `/app/vehicles/[slug]/page.tsx` - Vehicle detail pages
- `/lib/rankings.ts` - Ranking calculations

```typescript
const reviews = allReviews.filter((r: any) => {
  // Filter by generation year range
  if (r.review_year) {
    const reviewYear = parseInt(r.review_year)
    if (reviewYear < vehicle.yearStart || reviewYear > vehicle.yearEnd) {
      return false // Skip reviews outside this generation
    }
  }
  // ... other filters
})
```

**Impact:**
- Reviews now accurately match vehicle generations
- Prevents score pollution from older/newer generations
- Maintains data integrity for Rotten Tomatoes-style aggregation

---

## Recent Updates (2026-05-11) - Site Expansion to Current Cars

### Shift from "Used Cars" to "All Cars"

**Previous:** Site focused on used vehicles only (2000-2024)
**Now:** Expanded to include **2025-2026 model years** for all current-generation vehicles

### Vehicle Year Extension

**Scripts Created:**
- `/scripts/check-current-generation.js` - Identifies vehicles ending in 2024
- `/scripts/extend-all-current-gen.js` - Batch extends vehicles to 2026
- `/scripts/add-new-model-years.js` - Individual brand extension (legacy)

**Process:**
1. Identified 293 current-generation vehicles ending in 2024
2. Extended year range to 2026 (e.g., 2017-2024 → 2017-2026)
3. Appended new rows to Google Sheets (rows 671-940)
4. Synced to database

**Results:**
- **754 total vehicles** in database (up from 646)
- **293 current-generation vehicles** now extend to 2026
- **All 33 manufacturers** updated

**Brands Covered:**
Alfa Romeo, Audi, BMW, Buick, Cadillac, Chevrolet, Chrysler, Dodge, Ferrari, Ford, Genesis, GMC, Honda, Hyundai, Infiniti, Jaguar, Jeep, Kia, Land Rover, Lexus, Lincoln, Maserati, Mazda, Mercedes-Benz, Mitsubishi, Nissan, Porsche, RAM, Subaru, Tesla, Toyota, Volkswagen, Volvo

**Impact:**
- Site now covers **both used AND new cars**
- Positions as "Rotten Tomatoes for cars" (not just used car buyers)
- Future-proof for upcoming model years

---

## Recent Updates (2026-05-11-12) - AI-Generated Vehicle Images

### Nano Banana Integration

**Model:** `gemini-3.1-flash-image-preview` (Nano Banana 2)
**API:** Google AI Studio (free tier)
**Package:** `@google/generative-ai` v0.24.1

### Image Generation Specs

**Prompt Template:**
```
Professional automotive marketing photo of a {year} {make} {model}.
IMPORTANT: This must be specifically the {model} model, not any other trim level or variant.
3/4 front angle view, studio lighting, clean modern background, high-end commercial photography quality.
Glossy paint finish, dramatic lighting, shallow depth of field.
Photo should look like it's from an official press release or car magazine.
No people, no text overlays, pristine condition.
```

**Output:**
- Format: JPG (base64 encoded)
- Average size: 640-700 KB per image
- Resolution: High quality for web
- Style: Consistent professional marketing photos

### Scripts Created

1. **`/scripts/generate-vehicle-images.js`** - Main generation script
   - Reads from `Vehicles-New-Images` sheet (Google Sheets)
   - Generates images via Nano Banana API
   - Saves to `/public/images/vehicles/{slug}.jpg`
   - Updates column H in sheet with image path
   - Rate limit protection (90 requests/min, pause after)

2. **`/scripts/test-nano-banana.js`** - Test single image generation

3. **`/scripts/generate-images-overnight.sh`** - Batch automation script
   - Runs in background with 90-second pauses
   - Logs progress to `overnight-generation.log`

4. **`/scripts/list-available-models.js`** - Check accessible models

### NPM Scripts

```json
{
  "generate-images": "node scripts/generate-vehicle-images.js"
}
```

**Usage:** `pnpm generate-images`

### Rate Limits

**Free Tier Quotas:**
- **100 requests per minute** (per model)
- **1,000 requests per day** (per model)
- **1,500 requests per day** (total across all models)

**Current Status (as of 2026-05-12):**
- ✅ **213 images generated** successfully (33%)
- 🔴 **438 images remaining** (67%)
- ⏰ Daily quota exhausted (resets ~11 hours)

### Generated Images Breakdown

**Brands completed:**
- Alfa Romeo: 4 images
- Audi: 37 images
- BMW: 32 images
- Buick: 7 images
- Cadillac: 17 images
- Chevrolet: 15 images
- Chrysler: 7 images
- Dodge: 15 images
- Ferrari: 10 images
- Ford: 64+ images

**Quality Check:**
- All images match professional press photo quality
- Consistent 3/4 front angle
- Clean backgrounds, studio lighting
- No watermarks or text overlays
- Accurate vehicle representation (correct trim levels)

### Google Sheets Integration

**Sheet:** `Vehicles-New-Images` tab
**Columns:**
- A: Make
- B: Model
- C: Year Start
- D: Year End
- E: Engine
- F: Categories
- G: Wikipedia URL (source reference)
- H: Generated Image Path (filled by script)

**Workflow:**
1. Script reads rows from Vehicles-New-Images
2. Skips rows with existing image path (column H)
3. Generates image via Nano Banana API
4. Saves to `/public/images/vehicles/`
5. Updates column H with `/images/vehicles/{slug}.jpg`
6. Batch updates sheet at end

### Image Storage

**Location:** `/public/images/vehicles/`
**Naming:** `{slug}.jpg` (matches vehicle slug from database)
**Total size:** ~140 MB for 213 images (~660 KB average)

**Examples:**
- `/images/vehicles/alfa-romeo-giulia-2017.jpg`
- `/images/vehicles/bmw-m3-2021.jpg`
- `/images/vehicles/ford-mustang-2015.jpg`

### Next Steps

**To complete remaining 438 images:**
1. Wait for quota reset (~11 hours from exhaustion)
2. Run `pnpm generate-images` again
3. Generate ~200 more images (next day)
4. Repeat until all 651 complete
5. Estimated: 2-3 more days at current quota

**Alternative approaches tested:**
- ❌ `gemini-2.5-flash-image` (Nano Banana original) - API key invalid
- ❌ `gemini-3-pro-image-preview` (Nano Banana Pro) - API key invalid
- ❌ `imagen-4.0-fast-generate-001` (Imagen 4 Fast) - API key invalid
- ✅ Only `gemini-3.1-flash-image-preview` accessible with current key

**Quota Management:**
- Single Google Cloud project shares quota across all API keys
- Need separate Google account for fresh quota
- Or wait 24 hours for quota reset

### Technical Implementation

**Error Handling:**
- Automatic retry detection (reads retry delay from API)
- Skips already-generated images (idempotent)
- Logs all failures for manual review
- Rate limit tracking (requests per minute counter)

**Performance:**
- 3-second delay between requests (respect rate limits)
- Batch updates to Google Sheets (not per-image)
- Background execution support (`nohup` for overnight runs)

**Code Quality:**
```typescript
// Check for existing image before generation
const existingGeneratedImage = row[7] // Column H
if (existingGeneratedImage && existingGeneratedImage.trim() !== '') {
  console.log(`⏭️  Skipping ${make} ${model} - already has generated image`)
  continue
}

// Generate with Nano Banana
const imageModel = genAI.getGenerativeModel({
  model: 'gemini-3.1-flash-image-preview'
})

const result = await imageModel.generateContent(prompt)
const imagePart = response.candidates[0].content.parts.find(part => part.inlineData)
const base64Image = imagePart.inlineData.data
const imageBuffer = Buffer.from(base64Image, 'base64')

fs.writeFileSync(imagePath, imageBuffer)
```

---

## Recent Updates (2026-05-28) - Design Overhaul & Owner Score

### Road & Track / Motor Trend Aesthetic

**Removed Brutalist Design Elements:**
- Thick 2px black borders → Subtle 1px gray borders or shadows
- Polaroid photos with handwritten notes → Large hero images
- Chunky drop shadows (4px 4px 0px #000) → Subtle shadow-sm/shadow-md
- Cartoony score circles with thick borders → Clean circles with subtle shadows
- Flat colored backgrounds with borders → Gradient backgrounds

**New Visual Style:**
- **Hero Images**: 500-600px hero sections with vehicle images
  - Dark gradient overlays for text readability
  - Scores and specs overlaid on bottom
  - Clean, professional overlay design
- **Typography**: Increased sizes for better readability (sm → base, lg → xl)
- **Colors**: emerald-500 and blue-500 (cleaner palette)
- **Cards**: Shadow-based depth instead of border-based
- **Buttons**: bg-gray-900 with rounded-lg (no thick borders)
- **Spacing**: More breathing room throughout (gap-6 → gap-8)

**Updated Pages:**
- Homepage hero carousel with large vehicle images
- Vehicle detail pages (`/vehicles/[slug]`) with hero image treatment
- Test Camry page (`/test/camry`) matching new aesthetic
- All cards, buttons, and UI elements updated

### Tomatometer → Owner Score

**Renamed and Simplified:**
- "Tomatometer" → "Owner Score"
- Removed confusing "% Fresh" terminology
- Owner Score is now dummy data (75) showing "Coming soon"
- Will be calculated from Reddit/forum data in future

**Why the Change:**
- "Tomatometer" tied too closely to Rotten Tomatoes branding
- "Owner Score" is clearer and more automotive-appropriate
- Focuses primary attention on Critics Score (expert reviews)
- Sets clear expectation that owner data is coming from Reddit/forums

### Expert Review Links System

**How We Get Review Links:**
1. **Google Sheets Storage**: Columns AC-AH in "Vehicles" tab store critic review data:
   - AC: Critic Review 1 URL
   - AD: Critic Review 1 Source (e.g., "Motor Trend")
   - AE: Critic Review 2 URL
   - AF: Critic Review 2 Source
   - AG: Critic Review 3 URL
   - AH: Critic Review 3 Source

2. **Sync Process**: `scripts/sync-from-sheets.js` pulls these URLs into database
   - Syncs to `critic_review_1_url`, `critic_review_1_source`, etc. fields
   - Range: `A2:AH` includes all vehicle data plus critic reviews

3. **API Endpoint**: `/api/vehicle/[slug]` fetches individual vehicle data
   - Returns vehicle info with all critic review URLs and sources
   - Used by client components that need dynamic vehicle data

4. **Display**: Vehicle pages show review links in "Expert Analysis" section
   - Fallback to placeholder reviews if database has no URLs
   - Links open in new tab to full review articles

**Adding New Reviews:**
1. Open Google Sheet → Vehicles tab
2. Find the vehicle row
3. Add review URL to columns AC, AE, or AG
4. Add publication name to columns AD, AF, or AH
5. Run `pnpm db:sync-sheets`
6. Reviews appear on vehicle pages automatically

---

## Recent Updates (2026-05-12) - Review Data Sources

### Current Review Sources

The site now aggregates reviews from multiple sources for the "Rotten Tomatoes for cars" dual-scoring system:

**Critics Score Sources:**
- Consumer Reports
- JD Power
- Motor Trend
- Car and Driver
- Edmunds
- Road & Track
- Automobile Magazine
- Other professional automotive publications

**Community Score Sources (Phase 1 - Scraping):**
- **CarComplaints.com** - Owner complaint patterns and ratings
- **Reddit** - r/cars, r/whatcarshouldIbuy discussions
- **NHTSA Complaint Database** - Official safety complaints
- **Automotive Forums** - Model-specific owner communities

### Review Data Processing

**Current State:**
- 3,808 reviews fetched and stored in `data/merged_by_vehicle.json`
- Awaiting AI extraction (Haiku) to add structured fields:
  - `score` (0-100)
  - `verdict` (Recommended/Mixed/Not Recommended)
  - `pros` (array of positive points)
  - `cons` (array of negative points)
  - `sentiment` (positive/neutral/negative)

**Merge Script:** `/scripts/merge-new-reviews.js`
- Merges AI-processed reviews into existing data
- Skips duplicates by URL
- Recalculates aggregate scores per vehicle
- Filters by generation year automatically

### Tomatometer Calculation

**Formula:** `% of "Recommended" verdicts`

```typescript
const recommendedCount = reviews.filter(r => r.verdict === 'Recommended').length
const tomatometer = (recommendedCount / reviews.length) * 100
```

**Weighted Aggregate Scoring:**
- **Tier 1 publications:** 1.5× weight (Consumer Reports, JD Power)
- **Tier 2 publications:** 1.0× weight (Standard automotive media)

### Review Storage

**File Structure:**
```json
{
  "toyota-camry-2018": {
    "vehicle_id": "...",
    "make": "Toyota",
    "model": "Camry",
    "year_start": 2018,
    "year_end": 2023,
    "reviews": [
      {
        "review_year": 2019,
        "source": "Motor Trend",
        "url": "https://...",
        "score": 87,
        "verdict": "Recommended",
        "pros": ["Reliability", "Fuel economy"],
        "cons": ["Dated styling"],
        "excerpt": "...",
        "sentiment": "positive"
      }
    ],
    "aggregate": {
      "critics_score": 88,
      "tomatometer": 92,
      "total_reviews": 47,
      "recommended_count": 43
    }
  }
}
```

### Next Steps for Review System

1. **Run AI extraction** on 3,808 fetched reviews (Haiku processing)
2. **Merge processed reviews** via `merge-new-reviews.js`
3. **Update vehicle pages** to display real scores (replace dummy 88/91)
4. **Add review cards** with real excerpts and sources
5. **Implement Community Score** aggregation from forum/Reddit data

---

**Last Updated:** 2026-06-02
**Project Status:** Active Development
**Current Data:** 646 vehicles in database, 3,194 issues, 485 AI-generated images
**Review Coverage:** 411/646 vehicles (64%) with verified critic reviews
  - 29 hand-curated (v2 closed-source pipeline with 6 fetchable sources)
  - 219 verified single-generation (original scraper accurate, no ambiguity)
  - 163 verified current-generation multi-gen (2026 scraper grabbed recent reviews correctly)
  - 235 pending curation (older-generation multi-gen vehicles)
  - 10 insufficient data (show "Critics Score: Coming Soon")
**Design System:** Road & Track / Motor Trend-inspired clean, photo-first aesthetic
**Scoring:** Critics Score (expert reviews) + Owner Score (dummy data, Reddit integration planned)
**Images:** All vehicles have AI-generated professional marketing photos (Gemini/Nano Banana)
**Next Major Milestone:** Complete review curation for older-generation vehicles (~247 remaining, ~10 days at 24/day)
