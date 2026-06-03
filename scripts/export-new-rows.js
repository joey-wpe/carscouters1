const { google } = require('googleapis')
require('dotenv').config()

async function main() {
  const auth = new google.auth.GoogleAuth({
    keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  })

  const sheets = google.sheets({ version: 'v4', auth })
  const spreadsheetId = process.env.GOOGLE_SHEET_ID

  console.log('📖 Reading Vehicles-New sheet...')
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Vehicles-New!A2:AH',
  })

  const existingRows = response.data.values || []
  console.log(`Found ${existingRows.length} existing vehicles\n`)

  const vehiclesToExtend = [
    { make: 'Alfa Romeo', model: 'Giulia', yearStart: 2017, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Alfa Romeo', model: 'Giulia Quadrifoglio', yearStart: 2017, currentYearEnd: 2024, newYearEnd: 2026 },
    { make: 'Alfa Romeo', model: 'Stelvio', yearStart: 2018, currentYearEnd: 2024, newYearEnd: 2026 },
  ]

  console.log('New rows to add to Vehicles-New sheet:')
  console.log('=' .repeat(80))
  console.log()

  vehiclesToExtend.forEach(({ make, model, yearStart, currentYearEnd, newYearEnd }) => {
    const existingRow = existingRows.find(row => {
      const rowMake = row[0]
      const rowModel = row[1]
      const rowYearStart = row[2]
      const rowYearEnd = row[3]
      return rowMake === make &&
             rowModel === model &&
             parseInt(rowYearStart) === yearStart &&
             parseInt(rowYearEnd) === currentYearEnd
    })

    if (!existingRow) {
      console.log(`⚠️  Could not find ${make} ${model} (${yearStart}-${currentYearEnd})`)
      return
    }

    const newRow = [...existingRow]
    newRow[3] = newYearEnd.toString() // Update year_end

    console.log(`${make} ${model} (${yearStart}-${newYearEnd}):`)
    console.log(`Slug: ${newRow[7]}`)
    console.log()
    console.log('Tab-separated row (paste into Google Sheets):')
    console.log(newRow.join('\t'))
    console.log()
    console.log('-'.repeat(80))
    console.log()
  })

  console.log('📋 Instructions:')
  console.log('1. Open the Vehicles-New sheet in Google Sheets')
  console.log('2. Scroll to the bottom (after row ' + (existingRows.length + 1) + ')')
  console.log('3. Copy each tab-separated row above')
  console.log('4. Paste into a new row in the sheet')
  console.log('5. Run: node scripts/sync-from-sheets.js')
}

main().catch(console.error)
