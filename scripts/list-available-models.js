const https = require('https')
require('dotenv').config()

/**
 * List all available models for the API key
 */

async function listModels(apiKey) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'generativelanguage.googleapis.com',
      path: `/v1beta/models?key=${apiKey}`,
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    }

    console.log(`Fetching: ${options.hostname}${options.path.split('?')[0]}`)

    const req = https.request(options, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve(JSON.parse(data))
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${data}`))
        }
      })
    })

    req.on('error', reject)
    req.end()
  })
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY

  console.log('🔍 Checking available models...\n')

  try {
    const result = await listModels(apiKey)

    if (result.models) {
      console.log(`✅ Found ${result.models.length} models:\n`)

      result.models.forEach(model => {
        console.log(`- ${model.name}`)
        if (model.displayName) console.log(`  Display: ${model.displayName}`)
        if (model.description) console.log(`  Desc: ${model.description.substring(0, 80)}...`)
        if (model.supportedGenerationMethods) {
          console.log(`  Methods: ${model.supportedGenerationMethods.join(', ')}`)
        }
        console.log('')
      })

      // Look for image generation models
      const imageModels = result.models.filter(m =>
        m.name.toLowerCase().includes('imagen') ||
        m.supportedGenerationMethods?.includes('generateImage') ||
        m.displayName?.toLowerCase().includes('image')
      )

      if (imageModels.length > 0) {
        console.log('🎨 Image generation models:')
        imageModels.forEach(m => console.log(`  - ${m.name}`))
      } else {
        console.log('❌ No image generation models found')
        console.log('💡 Your API key may not have access to Imagen yet')
      }

    } else {
      console.log('Unexpected response:', result)
    }

  } catch (error) {
    console.error('❌ Error:', error.message)
  }
}

main()
