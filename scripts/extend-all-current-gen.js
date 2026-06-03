const { google } = require('googleapis')
require('dotenv').config()

async function main() {
  console.log('🚀 Extending ALL current-generation vehicles to 2026...\n')

  const auth = new google.auth.GoogleAuth({
    keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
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

  // Find all vehicles ending in 2024 (current generation)
  const currentGenVehicles = existingRows.filter(row => {
    const yearEnd = parseInt(row[3])
    return yearEnd === 2024
  })

  console.log(`Found ${currentGenVehicles.length} vehicles ending in 2024\n`)

  // Skip makes we already did
  const alreadyExtended = ['Alfa Romeo', 'Audi']

  const vehiclesToExtend = currentGenVehicles
    .filter(row => !alreadyExtended.includes(row[0]))
    .map(row => ({
      make: row[0],
      model: row[1],
      yearStart: parseInt(row[2]),
      yearEnd: parseInt(row[3]),
      engine: row[4],
    }))

  console.log(`Extending ${vehiclesToExtend.length} vehicles (skipping Alfa Romeo & Audi):\n`)

  const newRows = []

  vehiclesToExtend.forEach(({ make, model, yearStart, yearEnd, engine }) => {
    // Find the existing row
    const existingRow = existingRows.find(row => {
      return row[0] === make &&
             row[1] === model &&
             parseInt(row[2]) === yearStart &&
             parseInt(row[3]) === yearEnd &&
             row[4] === engine
    })

    if (!existingRow) {
      console.log(`⚠️  Could not find: ${make} ${model} (${yearStart}-${yearEnd})`)
      return
    }

    // Create new row with extended year
    const newRow = [...existingRow]
    newRow[3] = '2026' // Update year_end to 2026

    newRows.push(newRow)
    console.log(`✅ ${make} ${model} (${yearStart}-2024 → ${yearStart}-2026)`)
  })

  if (newRows.length === 0) {
    console.log('\n❌ No vehicles to extend.')
    return
  }

  console.log(`\n📝 Appending ${newRows.length} rows to sheet...`)

  const appendResponse = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'Vehicles-New!A:AH',
    valueInputOption: 'RAW',
    requestBody: {
      values: newRows,
    },
  })

  console.log(`\n✅ Success! Added ${newRows.length} vehicles.`)
  console.log(`   Updated range: ${appendResponse.data.updates.updatedRange}`)
  console.log('\n💡 Next steps:')
  console.log('   1. Run: node scripts/sync-from-sheets.js')
  console.log('   2. Check the website')
}

main().catch(error => {
  console.error('❌ Error:', error.message)
  process.exit(1)
})
