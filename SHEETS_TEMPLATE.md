# Google Sheets Template

Use this as a reference for creating your Google Sheet.

## Vehicles Sheet

Copy this table structure to create your "Vehicles" tab:

| Make | Model | Year Start | Year End | Engine | Categories | Typical Used Price USD | Slug |
|------|-------|------------|----------|--------|------------|----------------------|------|
| Toyota | Camry | 2018 | 2022 | 2.5L 4-cyl | sedan | 18000 | toyota-camry-2018 |
| Honda | Civic | 2016 | 2020 | 1.5L Turbo | sedan | 16000 | honda-civic-2016 |
| Ford | F-150 | 2015 | 2019 | 3.5L EcoBoost V6 | truck | 28000 | ford-f150-2015 |
| Mazda | CX-5 | 2017 | 2021 | 2.5L 4-cyl | suv | 20000 | mazda-cx5-2017 |
| Chevrolet | Silverado 1500 | 2014 | 2018 | 5.3L V8 | truck | 26000 | chevrolet-silverado-2014 |
| BMW | 3 Series | 2015 | 2018 | 2.0L Turbo | sedan,luxury | 22000 | bmw-3series-2015 |
| Tesla | Model 3 | 2018 | 2023 | Electric | sedan,ev | 35000 | tesla-model3-2018 |

### Categories Options:
- `sedan` - Passenger cars
- `suv` - Sport Utility Vehicles
- `truck` - Pickup trucks
- `sports` - Sports cars
- `luxury` - Luxury vehicles
- `ev` - Electric vehicles

You can use multiple categories separated by commas (e.g., "sedan,luxury")

## Issues Sheets (One per Manufacturer)

Instead of one massive "Issues" tab, create separate tabs for each manufacturer:
- Issues-Toyota
- Issues-Honda
- Issues-Ford
- Issues-BMW
- etc.

The sync script automatically detects all tabs starting with "Issues-" and syncs from all of them.

Copy this table structure to create each "Issues-[Manufacturer]" tab:

| Vehicle Slug | Component | Title | Description | Severity | Mileage Onset Low | Mileage Onset High | Repair Cost Low USD | Repair Cost High USD | Source Type | Source URL | Confidence |
|--------------|-----------|-------|-------------|----------|-------------------|-------------------|--------------------|--------------------|-------------|------------|------------|
| toyota-camry-2018 | Transmission | Delayed shifting in cold weather | Some owners report delayed or harsh shifting when transmission is cold, typically resolves after warmup. | 1 | 40000 | 80000 | 200 | 1500 | forum | https://example.com/forum | 3 |
| honda-civic-2016 | Engine | Oil dilution with fuel in cold climates | Turbo engines may experience fuel dilution in oil during short trips in cold weather. Honda issued TSB and extended warranty. | 2 | 20000 | 50000 | 0 | 500 | tsb | https://example.com/tsb | 5 |
| ford-f150-2015 | Engine | Timing chain tensioner failure | EcoBoost engines may experience cam phaser and timing chain issues causing rattling noise on cold start. Can lead to catastrophic engine failure if ignored. | 3 | 80000 | 120000 | 2000 | 5000 | manual |  | 4 |
| mazda-cx5-2017 | Infotainment | Touchscreen freezing or unresponsive | Some units experience intermittent touchscreen failures. Software updates available from dealer. | 1 | 10000 | 60000 | 0 | 1200 | forum |  | 3 |
| chevrolet-silverado-2014 | Transmission | 8-speed automatic shuddering | Widespread reports of transmission shudder during light acceleration. GM issued multiple TSBs. May require torque converter or full transmission replacement. | 3 | 30000 | 70000 | 1500 | 6000 | tsb | https://example.com/tsb | 5 |

### Severity Levels:
You can use either text or numbers:
- `Low` or `1` - Minor inconvenience, inexpensive repair
- `Medium` or `2` - Significant issue, moderately expensive repair
- `High` or `3` - Major failure, very expensive or safety-related

### Source Types:
- `nhtsa` - Official NHTSA complaint or recall
- `forum` - Community forum reports
- `tsb` - Technical Service Bulletin from manufacturer
- `manual` - Manually curated from various sources

### Confidence Levels (1-5):
- `1` - Single anecdotal report
- `2` - Few isolated reports
- `3` - Multiple reports, not yet verified
- `4` - Well-documented issue, multiple sources
- `5` - Official TSB or widespread documented problem

## Quick Start

1. Create a new Google Sheet
2. Create two tabs named exactly: "Vehicles" and "Issues"
3. Copy the header row (row 1) from each table above
4. Add your data starting from row 2
5. Follow the setup instructions in `GOOGLE_SHEETS_SETUP.md`
6. Run `pnpm db:sync-sheets` to import the data

## Tips

- **Slugs must be unique** - Use format: `make-model-yearstart` (all lowercase, hyphens)
- **Vehicle Slug in Issues** - Must exactly match a slug from the Vehicles sheet
- **Categories** - Can be comma-separated (no spaces after commas)
- **Optional fields** - Leave blank if not applicable (Engine, Mileage ranges, Repair costs, Source URL)
- **Year End** - Leave blank if it's a single model year
- **Prices** - Enter as numbers without $ or commas (e.g., 18000 not $18,000)

## Data Validation Tips

Before syncing, verify:
- [ ] All vehicle slugs are lowercase with hyphens
- [ ] All vehicle slugs in Issues sheet match the Vehicles sheet
- [ ] Severity is 1, 2, or 3
- [ ] Confidence is 1-5
- [ ] Source Type is one of: nhtsa, forum, tsb, manual
- [ ] Numeric fields (years, prices, mileage) contain only numbers
- [ ] Categories use the approved list: sedan, suv, truck, sports, luxury, ev
