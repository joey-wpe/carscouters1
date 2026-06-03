const { google } = require('googleapis')
require('dotenv').config()

async function main() {
  const auth = new google.auth.GoogleAuth({
    keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  })

  const sheets = google.sheets({ version: 'v4', auth })
  const spreadsheetId = process.env.GOOGLE_SHEET_ID

  console.log('📖 Checking Alfa Romeo vehicles in Vehicles-New sheet...\n')

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Vehicles-New!A2:H', // Just the key columns
  })

  const rows = response.data.values || []

  // Filter for Alfa Romeo
  const alfaRomeoVehicles = rows.filter(row => row[0] === 'Alfa Romeo')

  console.log(`Found ${alfaRomeoVehicles.length} Alfa Romeo vehicles:\n`)

  alfaRomeoVehicles.forEach(row => {
    const make = row[0]
    const model = row[1]
    const yearStart = row[2]
    const yearEnd = row[3]
    const engine = row[4] || 'N/A'
    const slug = row[7]

    console.log(`  ${model}`)
    console.log(`    Years: ${yearStart}-${yearEnd}`)
    console.log(`    Engine: ${engine}`)
    console.log(`    Slug: ${slug}`)
    console.log()
  })

  console.log('💡 These vehicles can be extended to 2025-2026 if still in production.')
}

main().catch(console.error)
