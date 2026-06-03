# Neon PostgreSQL Deployment Guide

**Status:** Ready for migration  
**Date:** June 3, 2026

---

## Pre-Deployment Checklist

✅ **Schema updated** - Changed from SQLite to PostgreSQL  
✅ **Native JSON type** - `categories` field uses Postgres JSON type  
✅ **Environment variables** - Added DATABASE_URL, DIRECT_URL, GOOGLE_CREDENTIALS_BASE64  
✅ **Google credentials** - Support for base64-encoded credentials in production  
✅ **Sync script** - Updated to handle JSON type and base64 credentials  
✅ **Type checking** - Clean (pnpm typecheck passed)  
✅ **Linting** - Clean (only font warning, not blocking)

---

## Step 1: Add Neon Connection Strings to .env

Paste your Neon credentials into `.env`:

```bash
# Database Configuration (Neon PostgreSQL)
DATABASE_URL="postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"

# Keep existing env vars
NHTSA_BASE_URL="https://api.nhtsa.gov"
GOOGLE_APPLICATION_CREDENTIALS="./google-credentials.json"
GOOGLE_SHEET_ID="1TrYcqB1RLu_LiePhsbWF_waFFaOeNCtcFd5b6bbwtbA"
```

**Note:** 
- `DATABASE_URL` = Pooled connection (for app runtime)
- `DIRECT_URL` = Direct connection (for migrations)

---

## Step 2: Generate Prisma Client

```bash
npx prisma generate
```

This regenerates the Prisma Client with the new PostgreSQL schema.

---

## Step 3: Push Schema to Neon (Fresh Database)

Since this is a fresh PostgreSQL database (migrating from SQLite), we need to backup old migrations and use `db push`:

```bash
# Backup SQLite migrations
mv prisma/migrations prisma/migrations-sqlite-backup

# Push schema directly to Neon
npx prisma db push
```

**What this does:**
- Creates `vehicles`, `issues`, and `score_cache` tables in Neon
- Syncs the PostgreSQL schema directly (no migration history needed for fresh DB)
- Uses `DIRECT_URL` for schema push

**Expected output:**
```
Prisma schema loaded from prisma/schema.prisma
Datasource "db": PostgreSQL database "neondb"
🚀  Your database is now in sync with your Prisma schema.
✔ Generated Prisma Client
```

**Note:** For future schema changes in production, use `npx prisma migrate dev` to create proper migrations.

---

## Step 4: Verify Empty Database

```bash
npx prisma studio
```

**Or use a quick query:**
```bash
npx prisma db execute --stdin <<EOF
SELECT COUNT(*) FROM vehicles;
EOF
```

**Expected:** 0 rows (empty database, ready to populate)

---

## Step 5: Run Initial Google Sheets Sync

```bash
node scripts/sync-from-sheets.js
```

**What this does:**
- Fetches ~650 vehicles from Google Sheets
- Fetches ~3,200 issues from 33 manufacturer sheets
- Downloads vehicle images to `/public/images/vehicles/`
- Populates Neon database

**Expected output:**
```
Starting Google Sheets sync...
Using GOOGLE_APPLICATION_CREDENTIALS file...
Fetching vehicles from Google Sheets...
Found 646 vehicles
...
✅ Sync complete
```

**Time:** ~5-10 minutes (downloading images takes most of the time)

---

## Step 6: Verify Data in Neon

### Option A: Prisma Studio (Visual)
```bash
npx prisma studio
```
Navigate to http://localhost:5555, check:
- Vehicles table has ~650 rows
- Issues table has ~3,200 rows
- Images exist in `/public/images/vehicles/`

### Option B: SQL Query (Fast)
```bash
npx prisma db execute --stdin <<EOF
SELECT 
  (SELECT COUNT(*) FROM vehicles) as vehicle_count,
  (SELECT COUNT(*) FROM issues) as issue_count;
EOF
```

**Expected output:**
```
vehicle_count | issue_count
--------------+-------------
646          | 3194
```

### Option C: Test a Sample Vehicle
```bash
npx prisma db execute --stdin <<EOF
SELECT slug, make, model, year_start, year_end, categories
FROM vehicles 
WHERE slug = 'toyota-camry-2018'
LIMIT 1;
EOF
```

**Expected:** Returns Toyota Camry with categories as JSON array

---

## Step 7: Test Local Dev Server

```bash
pnpm dev
```

Visit http://localhost:3000 and verify:
- ✅ Homepage loads
- ✅ Rankings page shows vehicles
- ✅ Vehicle detail pages load (e.g., http://localhost:3000/vehicles/toyota-camry-2018)
- ✅ Images display correctly
- ✅ Scores and issues render

---

## Step 8: Production Environment Variables (WP Engine)

**After Step 6 succeeds**, prepare these env vars for WP Engine:

```bash
# Database (Neon)
DATABASE_URL="postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"

# Google Sheets (Base64-encoded for production)
GOOGLE_CREDENTIALS_BASE64="<base64-encoded-service-account-json>"
GOOGLE_SHEET_ID="1TrYcqB1RLu_LiePhsbWF_waFFaOeNCtcFd5b6bbwtbA"

# NHTSA API
NHTSA_BASE_URL="https://api.nhtsa.gov"
```

**To generate GOOGLE_CREDENTIALS_BASE64:**
```bash
base64 -i google-credentials.json | tr -d '\n'
```

Copy the output and paste as `GOOGLE_CREDENTIALS_BASE64` in WP Engine env vars.

---

## Troubleshooting

### Issue: Migration fails with "database does not exist"
**Fix:** Verify `DATABASE_URL` and `DIRECT_URL` are correct. Check Neon dashboard that database exists.

### Issue: Sync script fails with "authentication error"
**Fix:** Verify `GOOGLE_APPLICATION_CREDENTIALS` path is correct and file exists.

### Issue: Categories showing as string instead of array
**Fix:** Regenerate Prisma Client: `npx prisma generate`

### Issue: Images not displaying
**Fix:** Check `/public/images/vehicles/` directory exists and has write permissions.

---

## Rollback Plan

If anything goes wrong:

1. **Keep using SQLite locally:**
   ```bash
   # In .env
   DATABASE_URL="file:./dev.db"
   ```

2. **Revert Prisma schema:**
   ```bash
   git checkout prisma/schema.prisma
   npx prisma generate
   ```

3. **Neon database is untouched** - just a fresh Postgres instance, no prod data at risk

---

## Next Steps After Success

1. ✅ Verify all data in Neon (Step 6)
2. ✅ Test local dev server (Step 7)
3. 🚀 Deploy to WP Engine with production env vars
4. 🔄 Set up weekly Google Sheets sync (cron or GitHub Actions)
5. 📊 Monitor Neon dashboard for query performance

---

**Current Status:** Ready for Step 1 (paste Neon credentials)

When you've added the credentials to `.env`, run Step 2 and let me know the results!
