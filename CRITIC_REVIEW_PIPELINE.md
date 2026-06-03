# CarScouters: Critic Review Discovery & Fetch Pipeline

This document is a complete handoff spec for Claude Code to build a two-stage pipeline that discovers and fetches critic reviews for the 600+ vehicles in the CarScouters database. It replaces the failed Manus pipeline (62% bad data due to JavaScript-rendered search pages).

**Read this entire doc before starting.** Then read `CLAUDE.md` for project context.

---

## TL;DR — What You're Building

Two scripts that run in sequence:

1. **`scripts/discover-reviews.js`** — Finds review URLs by parsing publisher sitemaps + Google News RSS. Outputs `review-urls.json` for manual inspection.
2. **`scripts/fetch-reviews.js`** — Reads the JSON, fetches each article's HTML, extracts main content with `@mozilla/readability`, saves cleaned text to `fetched-reviews.json`.

Extraction (Claude Haiku call to score/sentiment) is a **separate later stage** — not part of this build. Stop after fetching.

---

## Why This Approach Works

The failed Manus pipeline tried to scrape **search result pages**, which are JavaScript-rendered on every modern site. Search pages return empty shells to non-browser clients.

Article pages themselves are server-rendered (they have to be for SEO). So:

- **Discovery via sitemaps** = list of every URL the site wants indexed, in plain XML
- **Discovery via Google News RSS** = backup channel using Google's pre-crawled index
- **Article fetch via direct HTTP** = works fine because article pages aren't JS-only

No Playwright. No proxies. No paid scraping APIs. Just HTTP + XML parsing.

---

## Outlet List

### Failed outlets to retry (from Manus' analysis)

| Outlet | Sitemap URL | Strategy |
|---|---|---|
| Jalopnik | `https://jalopnik.com/sitemap.xml` | Sitemap → filter `/2*` paths (article slugs) |
| Electrek | `https://electrek.co/sitemap_index.xml` | Sitemap index → follow post sitemaps |
| Driving.ca | `https://driving.ca/sitemap.xml` | Sitemap → filter `/reviews/` |
| Motor1 | `https://www.motor1.com/sitemap_index.xml` | Sitemap index → article sitemaps; URLs contain make/model |
| Autoblog | `https://www.autoblog.com/sitemap.xml` | Sitemap → filter article URLs |
| Wheels Magazine AU | `https://www.wheelsmag.com.au/sitemap_index.xml` | WordPress sitemap index |
| InsideEVs | `https://insideevs.com/sitemap_index.xml` | Sitemap index |
| CarAdvice AU | `https://www.drive.com.au/sitemap.xml` | Note: CarAdvice rebranded to Drive.com.au |

### New outlets to add

| Outlet | Sitemap URL | Notes |
|---|---|---|
| The Drive | `https://www.thedrive.com/sitemap.xml` | Filter `/reviews/` |
| Hagerty | `https://www.hagerty.com/media/sitemap.xml` | Strong on enthusiast/classic cars |
| Petrolicious | `https://petrolicious.com/sitemap.xml` | Niche enthusiast content |
| The Truth About Cars | `https://www.thetruthaboutcars.com/sitemap.xml` | Reviews + opinion |
| MotorWeek | `https://www.motorweek.org/sitemap.xml` | Long-running TV show reviews |
| Carwow (UK) | `https://www.carwow.co.uk/sitemap.xml` | Excellent video review excerpts |
| Doug DeMuro / Cars and Bids | `https://carsandbids.com/sitemap.xml` | Note: mostly listings, may have limited review content |

**Verify each sitemap URL is live before processing.** Some sites move them or split into manufacturer-indexed sub-sitemaps. If a sitemap URL 404s, log it and skip — don't fail the whole run.

### Already-working outlets (do NOT re-scrape)

These had 90%+ success in Manus' run. Skip them entirely:
Car and Driver, MotorTrend, Kelley Blue Book, Road & Track, Autoweek, Top Gear, What Car, Auto Express, CarScoops (new batch), Car Expert AU (new batch).

---

## Stage 1: `scripts/discover-reviews.js`

### Goal

Produce `data/review-urls.json` with shape:

```json
{
  "metadata": {
    "generated_at": "2026-05-07T...",
    "total_urls": 8421,
    "outlets_processed": 15,
    "outlets_failed": ["petrolicious"],
    "vehicle_count": 602
  },
  "outlets": {
    "jalopnik": {
      "sitemap_url": "https://jalopnik.com/sitemap.xml",
      "discovery_method": "sitemap",
      "urls_found": 412,
      "urls": [
        {
          "vehicle_slug": "bmw-m4-2020",
          "url": "https://jalopnik.com/2020-bmw-m4-review-...",
          "title_guess": "2020 BMW M4 Review",
          "matched_via": "url-string-match",
          "confidence": 0.85
        }
      ]
    }
  }
}
```

### Logic

```
1. Load all vehicles from Prisma DB (use existing lib/db.ts)
   - For each vehicle, build a list of search terms:
     - "{make} {model}" lowercase
     - "{make}-{model}" hyphenated
     - "{model}" alone (for unique model names like "Wrangler")
     - Include year_start through year_end as numeric matchers
   
2. For each outlet:
   a. Try sitemap discovery first:
      - Fetch sitemap.xml (or sitemap_index.xml)
      - If it's an index, recursively fetch sub-sitemaps
      - Parse with `fast-xml-parser`
      - Filter URLs that look like reviews:
        * Contains "/review" or "/reviewed" or "/test" or "/first-drive"
        * OR matches the outlet's known review URL pattern
      - For each filtered URL, check against vehicle search terms
      - Score matches: 1.0 if make+model+year all in URL, 0.7 if make+model, 0.4 if just model
      - Keep matches >= 0.4 confidence
   
   b. If sitemap fails or yields <10 results, fall back to Google News RSS:
      - Query: `https://news.google.com/rss/search?q={make}+{model}+review+site:{domain}&hl=en-US`
      - Parse RSS, extract article URLs
      - Decode Google's redirect URLs (use `googlenews-decoder` package or HEAD request)
      - Same matching logic
   
   c. Dedupe URLs within each outlet (some sitemaps have dupes)
   
3. Write merged results to data/review-urls.json
4. Print summary table to stdout
```

### Required dependencies

```bash
pnpm add -D fast-xml-parser p-limit p-retry
```

(`p-limit` for concurrency control on sitemap fetches, `p-retry` for transient failures.)

### Concurrency & politeness

- Max 3 concurrent sitemap fetches across outlets
- 2-second delay between requests to the same domain
- User-Agent: `CarScouters/1.0 (+https://carscouters.com; contact: [your email])`
- Respect robots.txt — fetch `{domain}/robots.txt` first, log if sitemap fetch is disallowed (it almost never is)
- Cache fetched sitemaps to `tmp/sitemap-cache/{domain}.xml` so re-runs are fast

### Edge cases to handle

- **Sitemap index files** — many WordPress sites split sitemaps by date or post type. Look for `<sitemapindex>` root tag and recurse into the listed `<sitemap>` URLs. Cap recursion depth at 2.
- **Gzipped sitemaps** — some sites serve `.xml.gz`. Detect by `Content-Encoding` or `.gz` extension and decompress.
- **URL slug variations** — "BMW M4" might be `bmw-m4`, `m4`, `2020-bmw-m4`, `bmwm4`. Normalize both sides (lowercase, strip non-alphanumeric, collapse whitespace) before matching.
- **Year ranges** — A vehicle in your DB has `year_start` and `year_end`. A review URL might say `2020-bmw-m4` for a 2020-2024 generation vehicle. Match if URL year is in `[year_start, year_end]`.
- **Generation-level reviews** — Some reviews are about a generation, not a specific year. Don't penalize URLs without years; just lower confidence to 0.6.
- **Non-English outlets** — All listed outlets are English. If you add others later, this gets harder.

### Output validation

After generating the JSON, print to stdout:

```
Discovery complete:
  Total URLs found: 8,421
  Vehicles with >= 5 reviews: 412 / 602
  Vehicles with 0 reviews: 47 / 602
  
Per-outlet:
  jalopnik:        412 URLs (412 vehicles, 0.68 avg per vehicle)
  electrek:        198 URLs (198 vehicles, 0.33 avg per vehicle)
  ...

Vehicles with 0 reviews (top 10):
  - obscure-model-1
  - ...
```

This makes it easy to spot outlets that broke without diving into the JSON.

---

## Stage 2: `scripts/fetch-reviews.js`

### Goal

Read `data/review-urls.json`, fetch each article, extract clean main-content text using `@mozilla/readability`, save to `data/fetched-reviews.json`.

### Output shape

```json
{
  "metadata": {
    "generated_at": "...",
    "total_attempted": 8421,
    "total_succeeded": 7892,
    "total_failed": 529,
    "errors_by_outlet": { "driving-ca": 47, ... }
  },
  "reviews": [
    {
      "vehicle_slug": "bmw-m4-2020",
      "outlet": "jalopnik",
      "url": "https://...",
      "fetched_at": "2026-05-07T...",
      "status": "success",
      "title": "2020 BMW M4 Review: ...",
      "author": "John Doe",
      "published_at": "2020-04-15",
      "excerpt": "First 500 chars of clean text...",
      "content_length": 4823,
      "full_content": "Full extracted text..."
    },
    {
      "vehicle_slug": "audi-rs6-2022",
      "outlet": "thedrive",
      "url": "https://...",
      "status": "failed",
      "error": "HTTP 403"
    }
  ]
}
```

### Logic

```
1. Load review-urls.json
2. Flatten into a single queue: [{vehicle_slug, outlet, url}, ...]
3. Group by domain for politeness
4. For each domain (in parallel, max 5 concurrent domains):
   For each URL in domain (sequential, 3-second delay between):
     a. Fetch with realistic User-Agent and Accept headers
     b. If 200, parse with JSDOM + Readability
     c. Extract: title, byline, content, published date if available
     d. Truncate full_content to 8000 chars (enough for extraction)
     e. Generate excerpt = first 500 chars
     f. Save to results array
     g. On failure: log error, save status=failed record, continue
5. Write data/fetched-reviews.json
6. Save resume state to tmp/fetch-progress.json after every 50 URLs
   (so you can resume if the process dies)
```

### Required dependencies

```bash
pnpm add -D jsdom @mozilla/readability
# already added: p-limit, p-retry
```

### Critical: Resume capability

This will run for hours. Build resume from the start, not as an afterthought:

```javascript
// At startup, check tmp/fetch-progress.json
// If exists, load completed URL set, skip those in queue
// Save progress every 50 successful fetches
```

### Error handling per outlet

Some outlets will rate-limit harder than others. Treat 429 (Too Many Requests) and 503 (Service Unavailable) specially:

- On 429/503, double the delay for that domain for the next 10 requests
- After 3 consecutive failures from a domain, pause that domain for 5 minutes
- After 10 total failures from a domain, abandon it for this run and log loudly

### Content quality check

Before saving a "success" record, validate:

- `content.length > 500` (anything shorter is probably a stub/error page)
- `content` does not start with `<` (means HTML wasn't parsed)
- `content` does not contain "skip to main content" or "subscribe to continue" in first 200 chars (paywall/nav)

If any check fails, mark as `status: "low_quality"` instead of "success", but still save the record so you can audit later.

---

## What NOT to do

- ❌ Don't insert directly into Prisma. Output JSON. We'll handle DB insertion in a later stage after manual review.
- ❌ Don't run extraction (Haiku calls) in this script. That's a separate stage with its own cost considerations.
- ❌ Don't try to bypass paywalls. If the article is behind one, log it and move on.
- ❌ Don't use Playwright. The whole point is to avoid headless browsers.
- ❌ Don't skip the resume capability. If you run 5 hours and crash on hour 4, you'll be furious.
- ❌ Don't try to be clever about year matching — start with the simple rule (year in URL between year_start and year_end) and iterate if results are bad.

---

## Testing checklist

Before running the full discovery against all 602 vehicles, test with a 3-vehicle subset:

```bash
# Run with --limit flag for testing
node scripts/discover-reviews.js --limit 3
```

Then validate:
- [ ] At least 2 of 3 vehicles return reviews from at least 5 outlets
- [ ] No URL contains `?` query params from search forms
- [ ] No URL is to a tag/category/author page
- [ ] Confidence scores are sensibly distributed (not all 1.0 or all 0.4)

For fetch testing:

```bash
# Test fetch on first 20 URLs only
node scripts/fetch-reviews.js --limit 20
```

Validate:
- [ ] At least 80% return status="success"
- [ ] excerpt fields look like real article prose, not navigation
- [ ] No giant HTML strings in `full_content`
- [ ] No null titles for successful fetches

---

## File structure when done

```
carscouters/
├── scripts/
│   ├── discover-reviews.js       # NEW
│   ├── fetch-reviews.js          # NEW
│   └── lib/
│       ├── sitemap-parser.js     # NEW — XML parsing helpers
│       ├── url-matcher.js        # NEW — vehicle ↔ URL matching
│       └── outlet-config.js      # NEW — per-outlet sitemap URLs + patterns
├── data/
│   ├── review-urls.json          # OUTPUT of stage 1
│   └── fetched-reviews.json      # OUTPUT of stage 2
├── tmp/
│   ├── sitemap-cache/            # Cached XML sitemaps
│   └── fetch-progress.json       # Resume state
└── ...
```

`tmp/` and `data/` should be gitignored (data files will be huge).

---

## Cost & time expectations

- **Stage 1 discovery:** ~30 min, $0 (just HTTP requests to sitemaps + Google News RSS)
- **Stage 2 fetching:** ~6-8 hours unattended for ~8,000 URLs at 3-sec delays, $0
- **Later extraction stage** (not in this build): ~$3-5 in Claude Haiku tokens

Total replacement for the $50 / 3-day Manus run: under $5 and one overnight run, with significantly better coverage.

---

## When you're done

Print a final summary like:

```
=== CarScouters Critic Review Pipeline Complete ===

Discovery (stage 1):
  Outlets attempted: 15
  Outlets with >0 results: 14 (1 failed: petrolicious — 404 on sitemap)
  Total URLs discovered: 8,421
  Avg URLs per vehicle: 14.0

Fetching (stage 2):
  URLs attempted: 8,421
  Successful: 7,892 (93.7%)
  Low quality: 312 (3.7%)
  Failed: 217 (2.6%)
  
  Failures by reason:
    HTTP 403: 89
    HTTP 404: 67
    Timeout: 41
    Other: 20

Output files:
  data/review-urls.json (3.2 MB)
  data/fetched-reviews.json (94 MB)

Next steps:
  1. Manually inspect sample reviews in fetched-reviews.json
  2. Run extraction stage to score with Claude Haiku
  3. Insert into CriticReview table
```

Then stop. Don't run extraction. Don't insert into the DB. Let me review the output first.

---

## If something goes wrong

Common issues and fixes:

- **Sitemap returns HTML instead of XML** → Site has moved/blocked it. Fall back to Google News RSS for that outlet.
- **Readability returns null** → Article page is JS-rendered (rare for actual articles, but happens). Log and skip.
- **Lots of low_quality results from one outlet** → Their article URL pattern is different than expected. Inspect 5 URLs manually and adjust the filter.
- **Process keeps dying on memory** → The `fetched-reviews.json` is growing unbounded. Switch to streaming JSON-lines format (`fetched-reviews.jsonl`) — one record per line.

Ask for clarification only if a fundamental ambiguity in the spec is blocking you. Otherwise make the reasonable choice and document it in code comments.
