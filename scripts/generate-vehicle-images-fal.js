const { google } = require('googleapis')
const { fal } = require('@fal-ai/client')
const fs = require('fs')
const path = require('path')
const https = require('https')
require('dotenv').config()

/**
 * Generate professional vehicle images using FAL.ai FLUX.1-schnell
 * Reads from Vehicles-New-Images sheet, generates images, updates sheet
 */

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
      fs.unlink(filepath, () => {}) // Delete incomplete file
      reject(err)
    })
  })
}

async function main() {
  // Initialize FAL.ai
  fal.config({
    credentials: process.env.FAL_KEY
  })

  // Initialize Google Sheets
  const auth = new google.auth.GoogleAuth({
    keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  const sheets = google.sheets({ version: 'v4', auth })
  const spreadsheetId = process.env.GOOGLE_SHEET_ID

  console.log('📖 Reading Vehicles-New-Images sheet...\\n')

  // Read the sheet
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Vehicles-New-Images!A2:H', // A=Make, B=Model, C=Year Start, D=Year End, E=Engine, F=Categories, G=Wikipedia URL, H=Generated Image
  })

  const rows = response.data.values || []
  console.log(`Found ${rows.length} vehicles\\n`)

  // Limit to 100 images per batch
  const LIMIT = 100
  console.log(`🎯 Will generate up to ${LIMIT} images\\n`)

  // Create images directory if it doesn't exist
  const imagesDir = path.join(__dirname, '..', 'public', 'images', 'vehicles')
  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true })
  }

  const updates = []
  let generatedCount = 0

  for (let i = 0; i < rows.length; i++) {
    // Stop after generating LIMIT images
    if (generatedCount >= LIMIT) {
      console.log(`\\n✅ Reached limit of ${LIMIT} images, stopping.\\n`)
      break
    }

    const row = rows[i]
    const make = row[0]
    const model = row[1]
    const yearStart = row[2]
    const yearEnd = row[3]
    const wikipediaUrl = row[6] // Column G
    const existingGeneratedImage = row[7] // Column H

    // Generate slug from make, model, year
    const slug = `${make}-${model}-${yearStart}`.toLowerCase().replace(/\\s+/g, '-').replace(/[^a-z0-9-]/g, '')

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
CRITICAL: 3/4 front angle view showing both the front and side of the vehicle at 45 degrees. NOT straight-on frontal view.
Studio lighting, clean modern background, high-end commercial photography quality.
Glossy paint finish, dramatic lighting, shallow depth of field.
Photo should look like it's from an official press release or car magazine.
No people, no text overlays, pristine condition.`

      // Use FAL.ai FLUX.1-dev to generate the image (better quality than schnell)
      const result = await fal.subscribe('fal-ai/flux/dev', {
        input: {
          prompt: prompt,
          image_size: 'landscape_16_9', // 1024x576 - good for vehicle photos
          num_inference_steps: 28, // Higher quality (schnell used 4)
          guidance_scale: 3.5, // Follow prompt more closely
          num_images: 1,
          enable_safety_checker: false
        },
        logs: false
      })

      if (!result.data || !result.data.images || !result.data.images[0]) {
        throw new Error('No image found in response')
      }

      // Download the image
      const imageUrl = result.data.images[0].url
      const imagePath = path.join(imagesDir, `${slug}.jpg`)

      await downloadImage(imageUrl, imagePath)

      const publicPath = `/images/vehicles/${slug}.jpg`
      const stats = fs.statSync(imagePath)
      const sizeKB = (stats.size / 1024).toFixed(1)
      console.log(`✅ Generated: ${publicPath} (${sizeKB} KB)`)

      // Prepare update for column H (index 7)
      updates.push({
        range: `Vehicles-New-Images!H${i + 2}`,
        values: [[publicPath]],
      })

      generatedCount++

      // Small delay to avoid hammering the API (FAL.ai is very fast, minimal delay needed)
      await new Promise(resolve => setTimeout(resolve, 1000))

    } catch (error) {
      console.error(`❌ Failed to generate image for ${make} ${model}:`, error.message)
    }
  }

  // Batch update the sheet
  if (updates.length > 0) {
    console.log(`\\n📝 Updating ${updates.length} rows in sheet...`)

    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId,
      requestBody: {
        valueInputOption: 'RAW',
        data: updates,
      },
    })

    console.log(`✅ Updated ${updates.length} image paths in column H`)
  } else {
    console.log('\\n✅ No new images to generate')
  }

  console.log(`\\n🎉 Done! Generated ${generatedCount} images.`)
  console.log(`💰 Estimated cost: $${(generatedCount * 0.025).toFixed(2)} (at ~$0.025/image for FLUX.1-dev)`)
}

main().catch(error => {
  console.error('❌ Error:', error.message)
  process.exit(1)
})
