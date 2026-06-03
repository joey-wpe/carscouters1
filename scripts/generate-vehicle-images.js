const { google } = require('googleapis')
const { GoogleGenerativeAI } = require('@google/generative-ai')
const fs = require('fs')
const path = require('path')
require('dotenv').config()

/**
 * Generate professional vehicle images using Nano Banana (Gemini image generation)
 * Reads from Vehicles-New-Images sheet, generates images, updates sheet
 */

async function main() {
  // Initialize Google AI (Nano Banana)
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  const imageModel = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-image-preview' }) // Nano Banana 2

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
    range: 'Vehicles-New-Images!A2:H', // A=Make, B=Model, C=Year Start, D=Year End, E=Engine, F=Categories, G=Wikipedia URL, H=Generated Image
  })

  const rows = response.data.values || []
  console.log(`Found ${rows.length} vehicles\n`)

  // Limit to 100 images per batch
  const LIMIT = 100
  console.log(`🎯 Will generate up to ${LIMIT} images\n`)

  // Create images directory if it doesn't exist
  const imagesDir = path.join(__dirname, '..', 'public', 'images', 'vehicles')
  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true })
  }

  const updates = []
  let generatedCount = 0
  let requestsThisMinute = 0
  const RATE_LIMIT = 50 // Stay well under 100/min limit (50 requests, then pause)

  for (let i = 0; i < rows.length; i++) {
    // Stop after generating LIMIT images
    if (generatedCount >= LIMIT) {
      console.log(`\n✅ Reached limit of ${LIMIT} images, stopping.\n`)
      break
    }

    // Rate limit: pause if we've made 90 requests this minute
    if (requestsThisMinute >= RATE_LIMIT) {
      console.log(`\n⏸️  Hit rate limit (${RATE_LIMIT}/min). Waiting 65 seconds...\n`)
      await new Promise(resolve => setTimeout(resolve, 65000))
      requestsThisMinute = 0
    }

    const row = rows[i]
    const make = row[0]
    const model = row[1]
    const yearStart = row[2]
    const yearEnd = row[3]
    const wikipediaUrl = row[6] // Column G
    const existingGeneratedImage = row[7] // Column H

    // Generate slug from make, model, year
    const slug = `${make}-${model}-${yearStart}`.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

    // Skip if already generated
    if (existingGeneratedImage && existingGeneratedImage.trim() !== '') {
      console.log(`⏭️  Skipping ${make} ${model} - already has generated image`)
      continue
    }

    // Skip if no Wikipedia URL (optional - you can remove this check)
    if (!wikipediaUrl || wikipediaUrl.trim() === '') {
      console.log(`⚠️  Skipping ${make} ${model} - no Wikipedia URL`)
      continue
    }

    console.log(`🎨 Generating image for ${make} ${model} (${yearStart}-${yearEnd})...`)

    try {
      // Generate prompt for professional marketing photo
      // IMPORTANT: Be very specific about the exact model/trim to avoid confusion (e.g., A4 vs S4 vs RS4)
      const prompt = `Professional automotive press photo of a ${yearStart} ${make} ${model}.
IMPORTANT: This must be specifically the ${model} model, not any other trim level or variant.
3/4 front angle view, studio lighting, clean modern background, high-end commercial photography quality.
Glossy paint finish, dramatic lighting, shallow depth of field.
Photo should look like it's from an official press release or car magazine.
No people, no text overlays, pristine condition.`

      // Use Nano Banana to generate the image
      const result = await imageModel.generateContent(prompt)
      const response = result.response

      // Find the image in the response
      const imagePart = response.candidates[0].content.parts.find(part => part.inlineData)

      if (!imagePart) {
        throw new Error('No image found in response')
      }

      // Get base64 image data
      const base64Image = imagePart.inlineData.data
      const imageBuffer = Buffer.from(base64Image, 'base64')

      // Save the image
      const imagePath = path.join(imagesDir, `${slug}.jpg`)
      fs.writeFileSync(imagePath, imageBuffer)

      const publicPath = `/images/vehicles/${slug}.jpg`
      const sizeKB = (imageBuffer.length / 1024).toFixed(1)
      console.log(`✅ Generated: ${publicPath} (${sizeKB} KB)`)

      // Prepare update for column H (index 7)
      updates.push({
        range: `Vehicles-New-Images!H${i + 2}`,
        values: [[publicPath]],
      })

      generatedCount++
      requestsThisMinute++

      // Rate limiting - wait 5 seconds between generations to stay under 100 RPM
      await new Promise(resolve => setTimeout(resolve, 5000))

    } catch (error) {
      console.error(`❌ Failed to generate image for ${make} ${model}:`, error.message)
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
  process.exit(1)
})
