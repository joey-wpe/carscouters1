const { google } = require('googleapis')
require('dotenv').config()

async function main() {
  const makes = process.argv[2] ? process.argv[2].split(',') : []

  if (makes.length === 0) {
    console.log('Usage: node scripts/check-current-generation.js "Alfa Romeo,Audi"')
    process.exit(1)
  }

  const auth = new google.auth.GoogleAuth({
    keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  })

  const sheets = google.sheets({ version: 'v4', auth })
  const spreadsheetId = process.env.GOOGLE_SHEET_ID

  console.log(`📖 Checking vehicles for: ${makes.join(', ')}\n`)

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Vehicles-New!A2:H',
  })

  const rows = response.data.values || []

  makes.forEach(make => {
    const vehicles = rows.filter(row => row[0] === make)

    console.log(`\n${make} - Found ${vehicles.length} vehicles:`)
    console.log('='.repeat(80))

    // Group by year_end to find current generation (2024 or later)
    const currentGen = vehicles.filter(row => {
      const yearEnd = parseInt(row[3])
      return yearEnd >= 2024
    })

    const discontinued = vehicles.filter(row => {
      const yearEnd = parseInt(row[3])
      return yearEnd < 2024
    })

    if (currentGen.length > 0) {
      console.log(`\n✅ Current Generation (can extend to 2026):`)
      currentGen.forEach(row => {
        const model = row[1]
        const yearStart = row[2]
        const yearEnd = row[3]
        const engine = row[4] || 'N/A'
        console.log(`  ${model} (${yearStart}-${yearEnd})`)
        console.log(`    Engine: ${engine}`)
      })
    }

    if (discontinued.length > 0) {
      console.log(`\n❌ Discontinued (skip):`)
      discontinued.forEach(row => {
        const model = row[1]
        const yearStart = row[2]
        const yearEnd = row[3]
        console.log(`  ${model} (${yearStart}-${yearEnd})`)
      })
    }
  })
}

main().catch(console.error)
