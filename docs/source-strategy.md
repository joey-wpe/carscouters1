# Critic Review Source Strategy

Last updated: 2026-05-28

## Approved Sources (18 publications)

### Tier 1 (weighted 1.5× in aggregate scoring)
1. **Consumer Reports** — consumerreports.org — FULL
2. **JD Power** — jdpower.com — SNIPPET
3. **Edmunds** — edmunds.com — SNIPPET
4. **Kelley Blue Book** — kbb.com — SNIPPET  
5. **Car and Driver** — caranddriver.com — SNIPPET

### Tier 2 (weighted 1.0× in aggregate scoring)
6. **Motor Trend** — motortrend.com — SNIPPET
7. **Road & Track** — roadandtrack.com — SNIPPET
8. **Autoblog** — autoblog.com — SNIPPET
9. **The Drive** — thedrive.com — FULL
10. **Jalopnik** — jalopnik.com — FULL (no scores, but has pros/cons)
11. **MotorWeek** — motorweek.org — VARIES (untested)
12. **Autoweek** — autoweek.com — SNIPPET
13. **Top Gear** — topgear.com — SNIPPET
14. **Autocar (UK)** — autocar.co.uk — FULL
15. **CarExpert (AU)** — carexpert.com.au — SNIPPET (specs pages only)
16. **Drive/CarAdvice (AU)** — drive.com.au — SNIPPET
17. **Auto Express (UK)** — autoexpress.co.uk — FULL
18. **What Car? (UK)** — whatcar.com — FULL

## Removed Sources
- **Automobile Magazine** (merged into Motor Trend)
- **Wheels Magazine** (redirects to whichcar.com.au, removed from approved list)

## Source Types

**FULL** = Full review fetch works. Extract pros/cons/excerpt in our own words. Show full review card on site.

**SNIPPET** = Article fetch blocked (403) or site blocked. Use search result snippet for score only. Show "Score + source + link to full review" on site. Never fabricate pros/cons.

**VARIES** = Untested or depends on specific article.

## URL Discovery Methods by Source

| Source | Sitemap URL | Article Fetch | Recommended Strategy |
|--------|-------------|---------------|---------------------|
| Consumer Reports | None found | ✅ Works | WebSearch + direct fetch |
| JD Power | jdpower.com/sitemap_index.xml | ❌ Blocked (403) | WebSearch snippet-only |
| Edmunds | ❌ Blocked (403) | ❌ Blocked (403) | WebSearch snippet-only |
| Kelley Blue Book | kbb.com/sitemap-index.xml | ❌ Blocked (403) | WebSearch snippet-only |
| Car and Driver | ❌ Site blocked | ❌ Site blocked | WebSearch snippet-only |
| Motor Trend | ❌ Site blocked | ❌ Site blocked | WebSearch snippet-only |
| Road & Track | ❌ Site blocked | ❌ Site blocked | WebSearch snippet-only |
| Autoblog | autoblog.com/sitemaps.xml | ❌ Blocked (403) | WebSearch snippet-only |
| The Drive | thedrive.com/sitemap_index.xml | ✅ Works | Sitemap → fetch |
| Jalopnik | jalopnik.com/sitemap_index.xml | ✅ Works | Sitemap → fetch |
| MotorWeek | None found | Untested | WebSearch + try fetch |
| Autoweek | ❌ Site blocked | ❌ Site blocked | WebSearch snippet-only |
| Top Gear | ❌ Blocked (403) | Untested | WebSearch snippet-only |
| Autocar (UK) | autocar.co.uk/sitemap.xml | ✅ Works | Sitemap → fetch |
| CarExpert (AU) | carexpert.com.au/sitemap_index.xml | ❌ Specs only | WebSearch snippet-only |
| Drive/CarAdvice (AU) | ❌ Site blocked | ❌ Site blocked | WebSearch snippet-only |
| Auto Express (UK) | autoexpress.co.uk/sitemap.xml | ✅ Works | Sitemap → fetch |
| What Car? (UK) | whatcar.com/sitemap/index.xml | ✅ Works | Sitemap → fetch |

## Realistic Coverage Per Vehicle

**Full review cards (pros/cons/excerpt):** 3-6 reviews
- Consumer Reports, The Drive, What Car?, Jalopnik, Auto Express, Autocar

**Snippet-only cards (score + link):** 2-4 reviews
- JD Power, KBB, Edmunds (if score in snippet)
- Car and Driver, Motor Trend (if score in snippet)

**Target per vehicle:** 6-8 total reviews with source variety

## Score Extraction Rules (CRITICAL)

### For FULL sources:
- Use the source's actual published score/rating
- Normalize to 100-point scale:
  - 5-star → ×20 (e.g., 4/5 = 80)
  - 10-point → ×10 (e.g., 8/10 = 80)
  - Letter grades: A=92, B=82, C=72, D=62, F=45
  - Recommended/Not Recommended only → 80/50/65 (Rec/NotRec/Mixed)
- Extract pros/cons/excerpt in our own words from actual review text

### For SNIPPET sources:
- Score MUST appear verbatim in search result snippet
- Examples of acceptable snippets:
  - "JD Power gives the 2018 Camry 85/100"
  - "4.7 out of 5 stars from KBB"
  - "Edmunds Editor's Choice Award"
- If snippet only says "Edmunds reviews the 2018 Camry" with no score → DROP
- Never fabricate a score from absence of one
- Never fabricate pros/cons for snippet sources
- Link out to full review

## Minimum Review Threshold

**Do not publish Critics Score for vehicles with fewer than 3 verified reviews.**

If a vehicle yields < 3 verified reviews after searching all approved sources, leave score blank and show "Critics Score: Coming Soon" on site.

## Generation Verification (CRITICAL)

Every review must match the target generation using ONLY these signals:
- URL contains explicit model year within year_start–year_end range
- Article title contains explicit model year within range
- Publication date falls within generation years AND article reviews then-current car

If none confirm generation match → DISCARD. Do not infer. Do not use existing `review_year` field (contaminated by old fallback logic).

## Score Normalization Scale

When source uses its own scale, normalize as follows:
- 5-star → ×20 (4 stars = 80)
- 10-point → ×10 (8/10 = 80)
- A/B/C/D/F letter grade → A=92, B=82, C=72, D=62, F=45
- Recommended/Not Recommended only (no numeric score) → use 80 for Recommended, 50 for Not Recommended, 65 for Mixed
- Editor's Choice / Top Pick / "Best in class" awards → +5 bonus to score
