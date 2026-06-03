const { google } = require('googleapis')
require('dotenv').config()

/**
 * Add 2025-2026 model years for current-generation vehicles
 * Extends existing vehicles that are still in production
 */

async function main() {
  console.log('Adding new model years to Vehicles-New sheet...\n')

  // Set up Google Sheets API client with WRITE permissions
  const auth = new google.auth.GoogleAuth({
    keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'], // Full access for writing
  })

  const sheets = google.sheets({ version: 'v4', auth })
  const spreadsheetId = process.env.GOOGLE_SHEET_ID

  if (!spreadsheetId) {
    throw new Error('GOOGLE_SHEET_ID not set in .env')
  }

  // Fetch existing vehicles
  console.log('📖 Reading Vehicles-New sheet...')
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Vehicles-New!A2:AH', // All vehicle data
  })

  const existingRows = response.data.values || []
  console.log(`Found ${existingRows.length} existing vehicles\n`)

  // Define vehicles to extend to 2025-2026
  // All vehicles ending in 2024 (current generation still in production)
  const vehiclesToExtend = [
    // Alfa Romeo
    { make: 'Alfa Romeo', model: 'Giulia', yearStart: 2017, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Alfa Romeo', model: 'Giulia Quadrifoglio', yearStart: 2017, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Alfa Romeo', model: 'Stelvio', yearStart: 2018, currentYearEnd: 2024, newYearEnd: 2026 },

    // Audi
    { make: 'Audi', model: 'RS4', yearStart: 2017, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'A3', yearStart: 2022, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'A4', yearStart: 2017, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'A6', yearStart: 2019, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'Q3', yearStart: 2019, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'Q5', yearStart: 2018, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'Q7', yearStart: 2017, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'Q8', yearStart: 2019, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'A5', yearStart: 2018, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'A7', yearStart: 2019, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'A8', yearStart: 2019, currentYearEnd: 2024, newYearEnd: 2026, engine: '3.0L Turbo V6' },
    { make: 'Audi', model: 'A8', yearStart: 2019, currentYearEnd: 2024, newYearEnd: 2026, engine: '4.0L TT V8' },
    { make: 'Audi', model: 'e-tron GT', yearStart: 2022, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'S4', yearStart: 2018, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'S6', yearStart: 2020, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'S8', yearStart: 2020, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'SQ5', yearStart: 2018, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'SQ7', yearStart: 2020, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'SQ8', yearStart: 2020, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Audi', model: 'RS6', yearStart: 2021, currentYearEnd: 2024, newYearEnd: 2026 },
  ]

  const newRows = []

  // Process each vehicle to extend
  vehiclesToExtend.forEach(({ make, model, yearStart, currentYearEnd, newYearEnd, engine }) => {
    // Find the existing row - match on make, model, yearStart, yearEnd, and engine (if specified)
    const existingRow = existingRows.find(row => {
      const rowMake = row[0]
      const rowModel = row[1]
      const rowYearStart = row[2]
      const rowYearEnd = row[3]
      const rowEngine = row[4]

      const matchesBasic = rowMake === make &&
                          rowModel === model &&
                          parseInt(rowYearStart) === yearStart &&
                          parseInt(rowYearEnd) === currentYearEnd

      // If engine is specified, also match on that
      if (engine) {
        return matchesBasic && rowEngine === engine
      }

      return matchesBasic
    })

    if (!existingRow) {
      const engineInfo = engine ? ` (${engine})` : ''
      console.log(`⚠️  Warning: Could not find ${make} ${model}${engineInfo} (${yearStart}-${currentYearEnd})`)
      return
    }

    // Create new row with extended year range
    const newRow = [...existingRow]
    newRow[3] = newYearEnd.toString() // Update year_end (column D)

    // Keep the same slug - it identifies the generation, not specific year range
    // Slug stays as-is (e.g., alfa-romeo-giulia-952)

    newRows.push(newRow)
    const engineInfo = engine ? ` (${engine})` : ''
    console.log(`✅ Extended: ${make} ${model}${engineInfo} ${yearStart}-${currentYearEnd} → ${yearStart}-${newYearEnd}`)
  })

  if (newRows.length === 0) {
    console.log('\n❌ No vehicles were extended. Check the vehiclesToExtend array.')
    return
  }

  // Append new rows to sheet
  console.log(`\n📝 Appending ${newRows.length} new rows to Vehicles-New sheet...`)

  const appendResponse = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'Vehicles-New!A:AH',
    valueInputOption: 'RAW',
    requestBody: {
      values: newRows,
    },
  })

  console.log(`\n✅ Success! Added ${newRows.length} vehicles to the sheet.`)
  console.log(`   Updated range: ${appendResponse.data.updates.updatedRange}`)
  console.log('\n💡 Next steps:')
  console.log('   1. Run: node scripts/sync-from-sheets.js')
  console.log('   2. Check the website to verify the new vehicles appear')
}

main()
  .catch(error => {
    console.error('❌ Error:', error.message)
    process.exit(1)
  })
