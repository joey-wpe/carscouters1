const { google } = require('googleapis')
const fs = require('fs')
const path = require('path')
const https = require('https')
require('dotenv').config()

/**
 * Generate professional vehicle images using Google AI Studio API
 * Reads from Vehicles-New-Images sheet, generates images, updates sheet
 */

async function generateImage(prompt, apiKey) {
  return new Promise((resolve, reject) => {
    // Using Google AI Studio API endpoint
    // Replace 'MODEL_NAME' with the actual model name (e.g., 'imagen-3.0-generate-001')
    const url = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:predict?key=${apiKey}`

    const postData = JSON.stringify({
      prompt: prompt,
      number_of_images: 1,
      aspect_ratio: "16:9"
    })

    const urlObj = new URL(url)
    const options = {
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }

    const req = https.request(options, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            resolve(JSON.parse(data))
          } catch (e) {
            reject(new Error(`Failed to parse response: ${data}`))
          }
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${data}`))
        }
      })
    })

    req.on('error', reject)
    req.write(postData)
    req.end()
  })
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY

  // Initialize Google Sheets
  const auth = new google.auth.GoogleAuth({
    keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  const sheets = google.sheets({ version: 'v4', auth })
  const spreadsheetId = process.env.GOOGLE_SHEET_ID

  console.log('📖 Reading Vehicles-New-Images sheet...\n')

  // Read the sheet
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Vehicles-New-Images!A2:H',
  })

  const rows = response.data.values || []
  console.log(`Found ${rows.length} vehicles\n`)

  // Limit to 10 images for testing
  const LIMIT = 10
  console.log(`🎯 Will generate up to ${LIMIT} images for testing\n`)

  // Create images directory if it doesn't exist
  const imagesDir = path.join(__dirname, '..', 'public', 'images', 'vehicles')
  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true })
  }

  const updates = []
  let generatedCount = 0

  for (let i = 0; i < rows.length && generatedCount < LIMIT; i++) {
    const row = rows[i]
    const make = row[0]
    const model = row[1]
    const yearStart = row[2]
    const yearEnd = row[3]
    const wikipediaUrl = row[6]
    const existingGeneratedImage = row[7]

    // Generate slug from make, model, year
    const slug = `${make}-${model}-${yearStart}`.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

    // Skip if already generated
    if (existingGeneratedImage && existingGeneratedImage.trim() !== '') {
      console.log(`⏭️  Skipping ${make} ${model} - already has generated image`)
      continue
    }

    console.log(`🎨 Generating image for ${make} ${model} (${yearStart}-${yearEnd})...`)

    try {
      // Generate prompt for professional marketing photo
      const prompt = `Professional automotive marketing photo of a ${yearStart} ${make} ${model}. 3/4 front angle view, studio lighting, clean modern background, high-end commercial photography quality. Glossy paint finish, dramatic lighting, shallow depth of field. Photo should look like it's from an official press release or car magazine. No people, no text overlays, pristine condition.`

      console.log(`   Sending request to Imagen API...`)
      const result = await generateImage(prompt, apiKey)

      console.log(`   Response received:`, JSON.stringify(result).substring(0, 200))

      // The response structure depends on the actual API
      // You'll need to adjust this based on what the API returns
      let base64Image
      if (result.predictions && result.predictions[0] && result.predictions[0].bytesBase64Encoded) {
        base64Image = result.predictions[0].bytesBase64Encoded
      } else if (result.images && result.images[0]) {
        base64Image = result.images[0]
      } else {
        throw new Error(`Unexpected response format: ${JSON.stringify(result)}`)
      }

      // Save the image
      const imageBuffer = Buffer.from(base64Image, 'base64')
      const imagePath = path.join(imagesDir, `${slug}.jpg`)
      fs.writeFileSync(imagePath, imageBuffer)

      const publicPath = `/images/vehicles/${slug}.jpg`
      console.log(`✅ Generated: ${publicPath}`)

      // Prepare update for column H
      updates.push({
        range: `Vehicles-New-Images!H${i + 2}`,
        values: [[publicPath]],
      })

      generatedCount++

      // Rate limiting - wait 3 seconds between generations
      await new Promise(resolve => setTimeout(resolve, 3000))

    } catch (error) {
      console.error(`❌ Failed to generate image for ${make} ${model}:`, error.message)
      console.error(`   Full error:`, error)
    }
  }

  // Batch update the sheet
  if (updates.length > 0) {
    console.log(`\n📝 Updating ${updates.length} rows in sheet...`)

    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId,
      requestBody: {
        valueInputOption: 'RAW',
        data: updates,
      },
    })

    console.log(`✅ Updated ${updates.length} image paths in column H`)
  } else {
    console.log('\n✅ No new images to generate')
  }

  console.log(`\n🎉 Done! Generated ${generatedCount} images.`)
}

main().catch(error => {
  console.error('❌ Error:', error.message)
  console.error(error)
  process.exit(1)
})
