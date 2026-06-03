# Google Sheets Integration Setup

This guide will help you set up Google Sheets as your data source for CarScouters.

## 1. Create a Google Sheet

Create a new Google Sheet with two tabs:

### Tab 1: "Vehicles"

**Headers (Row 1):**
| Make | Model | Year Start | Year End | Engine | Categories | Typical Used Price USD | Slug |
|------|-------|------------|----------|--------|------------|----------------------|------|

**Example data (Row 2+):**
| Toyota | Camry | 2018 | 2022 | 2.5L 4-cyl | sedan | 18000 | toyota-camry-2018 |
| Honda | Civic | 2016 | 2020 | 1.5L Turbo | sedan | 16000 | honda-civic-2016 |
| Ford | F-150 | 2015 | 2019 | 3.5L EcoBoost V6 | truck | 28000 | ford-f150-2015 |

**Column details:**
- **Make**: Vehicle manufacturer (e.g., Toyota, Honda, Ford)
- **Model**: Vehicle model (e.g., Camry, Civic, F-150)
- **Year Start**: First year of the generation (e.g., 2018)
- **Year End**: Last year of the generation (leave blank if same as Year Start)
- **Engine**: Engine description (optional, e.g., "2.5L 4-cyl")
- **Categories**: Comma-separated categories (e.g., "sedan" or "truck,luxury")
  - Options: sedan, suv, truck, sports, luxury, ev
- **Typical Used Price USD**: Average used market price (e.g., 18000)
- **Slug**: URL-safe unique identifier (e.g., toyota-camry-2018)
  - Must be lowercase, no spaces, use hyphens

### Tab 2: "Issues"

**Headers (Row 1):**
| Vehicle Slug | Component | Title | Description | Severity | Mileage Onset Low | Mileage Onset High | Repair Cost Low USD | Repair Cost High USD | Source Type | Source URL | Confidence |
|--------------|-----------|-------|-------------|----------|-------------------|-------------------|--------------------|--------------------|-------------|------------|------------|

**Example data (Row 2+):**
| toyota-camry-2018 | Transmission | Delayed shifting in cold weather | Some owners report delayed or harsh shifting when transmission is cold | 1 | 40000 | 80000 | 200 | 1500 | forum | https://example.com | 3 |

**Column details:**
- **Vehicle Slug**: Must match a slug from the Vehicles tab
- **Component**: Affected system (e.g., Transmission, Engine, Brakes)
- **Title**: Short issue description (e.g., "Delayed shifting in cold weather")
- **Description**: Detailed explanation of the issue
- **Severity**: Issue severity level
  - 1 = Low (minor inconvenience)
  - 2 = Medium (significant issue, expensive repair)
  - 3 = High (major failure, very expensive or dangerous)
- **Mileage Onset Low**: Typical mileage when issue first appears (optional)
- **Mileage Onset High**: Typical mileage range upper bound (optional)
- **Repair Cost Low USD**: Minimum repair cost estimate (optional)
- **Repair Cost High USD**: Maximum repair cost estimate (optional)
- **Source Type**: Data source (options: nhtsa, forum, tsb, manual)
- **Source URL**: Link to source (optional)
- **Confidence**: Data reliability (1-5 scale)
  - 1 = Anecdotal, single report
  - 3 = Multiple reports, unverified
  - 5 = Official TSB or widespread documented issue

## 2. Set up Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Enable the **Google Sheets API**:
   - Navigate to "APIs & Services" > "Library"
   - Search for "Google Sheets API"
   - Click "Enable"

## 3. Create Service Account Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "Service Account"
3. Fill in:
   - **Service account name**: carscouters-sheets-reader
   - **Service account description**: Read-only access to CarScouters data sheet
4. Click "Create and Continue"
5. Skip "Grant this service account access to project" (not needed)
6. Click "Done"
7. Click on the newly created service account
8. Go to the "Keys" tab
9. Click "Add Key" > "Create new key"
10. Choose "JSON" format
11. Click "Create" - this downloads a JSON file

## 4. Configure the Application

1. Move the downloaded JSON file to your project:
   ```bash
   mv ~/Downloads/carscouters-*.json /Users/joey.teng/Documents/Scout/google-credentials.json
   ```

2. Add the credentials file to `.gitignore`:
   ```
   google-credentials.json
   ```

3. Update `.env` file:
   ```bash
   GOOGLE_APPLICATION_CREDENTIALS=./google-credentials.json
   GOOGLE_SHEET_ID=your_spreadsheet_id_here
   ```

4. Get your spreadsheet ID:
   - Open your Google Sheet
   - Copy the ID from the URL: `https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit`
   - Paste it into the `.env` file

## 5. Share the Sheet with Service Account

1. Open your Google Sheet
2. Click "Share" button
3. Copy the service account email from the JSON credentials file
   - It looks like: `carscouters-sheets-reader@PROJECT_ID.iam.gserviceaccount.com`
4. Paste the email in the "Add people and groups" field
5. Set permission to "Viewer"
6. Click "Send"

## 6. Sync Data

Run the sync command:

```bash
pnpm db:sync-sheets
```

Or manually:

```bash
node scripts/sync-from-sheets.js
```

## 7. Automated Syncing (Optional)

To sync automatically every time you deploy or on a schedule, you can:

### Option A: Manual sync before build
Add to `package.json`:
```json
"scripts": {
  "prebuild": "node scripts/sync-from-sheets.js"
}
```

### Option B: Cron job (for production)
Set up a cron job to run the sync script every hour:
```bash
0 * * * * cd /path/to/project && node scripts/sync-from-sheets.js
```

## Template Google Sheet

You can make a copy of this template sheet:
[CarScouters Data Template](#) _(you'll need to create this)_

Or manually create a sheet following the structure above.

## Troubleshooting

**Error: "The caller does not have permission"**
- Make sure you shared the sheet with the service account email
- Verify the email matches the one in your credentials JSON file

**Error: "GOOGLE_SHEET_ID not set in .env"**
- Add the spreadsheet ID to your `.env` file
- Make sure there are no quotes around the ID

**Error: "Unable to read file"**
- Verify the path to `google-credentials.json` is correct in `.env`
- Make sure the file exists and is valid JSON

**Vehicles/Issues not showing up**
- Check that your sheet tabs are named exactly "Vehicles" and "Issues"
- Verify the data starts in row 2 (row 1 should be headers)
- Check the terminal output for any skipped rows and fix the data
