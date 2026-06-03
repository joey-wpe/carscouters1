const { PrismaClient } = require('@prisma/client')
const { google } = require('googleapis')
const https = require('https')
const fs = require('fs')
const path = require('path')

const prisma = new PrismaClient()

// Helper function to download image from URL
async function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath)
    https.get(url, (response) => {
      response.pipe(file)
      file.on('finish', () => {
        file.close()
        resolve()
      })
    }).on('error', (err) => {
      fs.unlink(filepath, () => {}) // Delete partial file
      reject(err)
    })
  })
}

async function main() {
  console.log('Starting Google Sheets sync...')

  // Set up Google Sheets API client
  let auth
  if (process.env.GOOGLE_CREDENTIALS_BASE64) {
    // Production: decode base64-encoded credentials
    console.log('Using GOOGLE_CREDENTIALS_BASE64...')
    const credentials = JSON.parse(
      Buffer.from(process.env.GOOGLE_CREDENTIALS_BASE64, 'base64').toString('utf-8')
    )
    auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    })
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    // Local dev: use file path
    console.log('Using GOOGLE_APPLICATION_CREDENTIALS file...')
    auth = new google.auth.GoogleAuth({
      keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    })
  } else {
    throw new Error('Either GOOGLE_CREDENTIALS_BASE64 or GOOGLE_APPLICATION_CREDENTIALS must be set')
  }

  const sheets = google.sheets({ version: 'v4', auth })
  const spreadsheetId = process.env.GOOGLE_SHEET_ID

  if (!spreadsheetId) {
    throw new Error('GOOGLE_SHEET_ID not set in .env')
  }

  // Fetch vehicles from the "Vehicles-New" sheet
  console.log('Fetching vehicles from Google Sheets...')
  const vehiclesResponse = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Vehicles-New!A2:AH', // Skip header row, include image URL (I), maintenance costs (J-O), NHTSA data (P-Q), and critic reviews (AC-AH)
  })

  const vehicleRows = vehiclesResponse.data.values || []
  console.log(`Found ${vehicleRows.length} vehicles`)

  // Get all sheet tabs to find Issues-* tabs
  console.log('Discovering Issues tabs...')
  const metadata = await sheets.spreadsheets.get({ spreadsheetId })
  const allTabs = metadata.data.sheets.map(s => s.properties.title)
  const issuesTabs = allTabs.filter(name => name.startsWith('Issues-'))

  console.log(`Found ${issuesTabs.length} manufacturer-specific Issues tabs:`)
  issuesTabs.forEach(tab => console.log(`  - ${tab}`))

  // Fetch issues from all "Issues-*" tabs
  console.log('\nFetching issues from all tabs...')
  let issueRows = []

  for (const tabName of issuesTabs) {
    try {
      const issuesResponse = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `${tabName}!A2:L`, // Skip header row, columns M and N removed
      })

      const rows = issuesResponse.data.values || []
      issueRows = issueRows.concat(rows)
      console.log(`  ${tabName}: ${rows.length} issues`)
    } catch (error) {
      console.warn(`  Warning: Could not read ${tabName}: ${error.message}`)
    }
  }

  console.log(`\nTotal issues found: ${issueRows.length}`)

  // Process vehicles
  const vehicleMap = new Map() // slug -> vehicle

  for (const row of vehicleRows) {
    const [
      make,
      model,
      yearStart,
      yearEnd,
      engine,
      categories,
      typicalUsedPriceUsd,
      slug,
      imageUrl,
      maintOilChangesUsd,
      maintTiresUsd,
      maintBrakesUsd,
      maintFiltersUsd,
      maintOtherUsd,
      maintTotalUsd,
      nhtsaComplaintCount,
      nhtsaComplaintUrl,
      // Columns R-AB (indices 17-27) are unused/empty - 11 columns
      , , , , , , , , , , ,
      // Columns AC-AH (indices 28-33) are critic reviews
      criticReview1Url,
      criticReview1Source,
      criticReview2Url,
      criticReview2Source,
      criticReview3Url,
      criticReview3Source,
    ] = row

    if (!make || !model || !yearStart || !slug) {
      console.warn(`Skipping incomplete vehicle row: ${row.join(', ')}`)
      continue
    }

    // Handle image URL or path
    let imagePath = null
    if (imageUrl && imageUrl.trim()) {
      const trimmedUrl = imageUrl.trim()

      // Check if it's already a local path (starts with /)
      if (trimmedUrl.startsWith('/')) {
        // It's already a local path, just use it directly
        imagePath = trimmedUrl
      } else {
        // It's an external URL, download it
        // Determine file extension from URL
        const urlExt = path.extname(new URL(trimmedUrl).pathname) || '.jpg'
        const filename = `${slug.trim()}${urlExt}`
        const filepath = path.join(process.cwd(), 'public', 'images', 'vehicles', filename)

        try {
          // Only download if file doesn't exist
          if (!fs.existsSync(filepath)) {
            await downloadImage(trimmedUrl, filepath)
            console.log(`  ✓ Downloaded image for ${slug}`)
          }
          imagePath = `/images/vehicles/${filename}`
        } catch (error) {
          console.warn(`  ✗ Failed to download image for ${slug}: ${error.message}`)
        }
      }
    }

    const vehicleData = {
      make: make.trim(),
      model: model.trim(),
      yearStart: parseInt(yearStart),
      yearEnd: yearEnd ? parseInt(yearEnd) : parseInt(yearStart),
      engine: engine || null,
      categories: categories ? categories.split(',').map(c => c.trim().toLowerCase()) : ['sedan'],
      typicalUsedPriceUsd: typicalUsedPriceUsd ? parseInt(typicalUsedPriceUsd) : null,
      slug: slug.trim(),
      imageUrl: imagePath,
      maintOilChangesUsd: maintOilChangesUsd ? parseInt(maintOilChangesUsd) : null,
      maintTiresUsd: maintTiresUsd ? parseInt(maintTiresUsd) : null,
      maintBrakesUsd: maintBrakesUsd ? parseInt(maintBrakesUsd) : null,
      maintFiltersUsd: maintFiltersUsd ? parseInt(maintFiltersUsd) : null,
      maintOtherUsd: maintOtherUsd ? parseInt(maintOtherUsd) : null,
      maintTotalUsd: maintTotalUsd ? parseInt(maintTotalUsd) : null,
      nhtsaComplaintCount: nhtsaComplaintCount ? parseInt(nhtsaComplaintCount) : null,
      nhtsaComplaintUrl: nhtsaComplaintUrl?.trim() || null,
      criticReview1Url: criticReview1Url?.trim() || null,
      criticReview1Source: criticReview1Source?.trim() || null,
      criticReview2Url: criticReview2Url?.trim() || null,
      criticReview2Source: criticReview2Source?.trim() || null,
      criticReview3Url: criticReview3Url?.trim() || null,
      criticReview3Source: criticReview3Source?.trim() || null,
    }

    const vehicle = await prisma.vehicle.upsert({
      where: { slug: vehicleData.slug },
      update: vehicleData,
      create: vehicleData,
    })

    vehicleMap.set(vehicle.slug, vehicle)
    console.log(`✓ Vehicle: ${vehicle.make} ${vehicle.model} (${vehicle.slug})`)
  }

  // Delete existing issues before importing new ones (to handle deletions in sheets)
  const vehicleIds = Array.from(vehicleMap.values()).map(v => v.id)
  if (vehicleIds.length > 0) {
    await prisma.issue.deleteMany({
      where: {
        vehicleId: { in: vehicleIds },
      },
    })
  }

  // Process issues
  for (const row of issueRows) {
    const [
      vehicleSlug,
      component,
      title,
      description,
      severity,
      mileageOnsetLow,
      mileageOnsetHigh,
      repairCostLowUsd,
      repairCostHighUsd,
      sourceType,
      sourceUrl,
      confidence,
    ] = row

    if (!vehicleSlug || !component || !title) {
      console.warn(`Skipping incomplete issue row: ${row.join(', ')}`)
      continue
    }

    const vehicle = vehicleMap.get(vehicleSlug.trim())
    if (!vehicle) {
      console.warn(`Vehicle not found for slug: ${vehicleSlug}`)
      continue
    }

    // Parse and validate severity (1-5)
    // Handle both text ("Low", "Moderate", "High", "Severe", "Extreme") and numeric values
    let parsedSeverity = 1
    if (severity) {
      const severityStr = severity.toString().toLowerCase().trim()
      if (severityStr === 'low' || severityStr === '1') {
        parsedSeverity = 1
      } else if (severityStr === 'moderate' || severityStr === 'mod' || severityStr === '2') {
        parsedSeverity = 2
      } else if (severityStr === 'high' || severityStr === '3') {
        parsedSeverity = 3
      } else if (severityStr === 'severe' || severityStr === '4') {
        parsedSeverity = 4
      } else if (severityStr === 'extreme' || severityStr === '5') {
        parsedSeverity = 5
      } else {
        const numSeverity = parseInt(severity)
        if (!isNaN(numSeverity) && numSeverity >= 1 && numSeverity <= 5) {
          parsedSeverity = numSeverity
        }
      }
    }

    // Parse and validate confidence (1-5)
    // Handle both text ("Low", "Medium", "High") and numeric values
    let parsedConfidence = 3 // default to medium
    if (confidence) {
      const confidenceStr = confidence.toString().toLowerCase().trim()
      if (confidenceStr === 'low' || confidenceStr === '1') {
        parsedConfidence = 2
      } else if (confidenceStr === 'medium' || confidenceStr === 'med' || confidenceStr === '3') {
        parsedConfidence = 3
      } else if (confidenceStr === 'high' || confidenceStr === '5') {
        parsedConfidence = 5
      } else {
        const numConfidence = parseInt(confidence)
        if (!isNaN(numConfidence) && numConfidence >= 1 && numConfidence <= 5) {
          parsedConfidence = numConfidence
        }
      }
    }

    // Helper to parse integers, handling empty strings
    const parseIntOrNull = (value) => {
      if (!value || value.toString().trim() === '') return null
      const parsed = parseInt(value)
      return isNaN(parsed) ? null : parsed
    }

    const issueData = {
      vehicleId: vehicle.id,
      component: component.trim().toUpperCase(), // Normalize component names
      title: title.trim(),
      description: description?.trim() || '',
      severity: parsedSeverity,
      mileageOnsetLow: parseIntOrNull(mileageOnsetLow),
      mileageOnsetHigh: parseIntOrNull(mileageOnsetHigh),
      repairCostLowUsd: parseIntOrNull(repairCostLowUsd),
      repairCostHighUsd: parseIntOrNull(repairCostHighUsd),
      sourceType: sourceType?.trim() || 'manual',
      sourceUrl: sourceUrl?.trim() || null,
      confidence: parsedConfidence,
    }

    await prisma.issue.create({ data: issueData })
    console.log(`  ✓ Issue: ${issueData.title}`)
  }

  console.log('\nSync completed successfully!')
}

main()
  .catch(e => {
    console.error('Error syncing from Google Sheets:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
