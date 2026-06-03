const fs = require('fs')
const path = require('path')

/**
 * Merge new fetched reviews with existing merged_by_vehicle.json
 *
 * This script assumes the new reviews have been processed through AI extraction
 * to have score, verdict, pros, cons, sentiment fields.
 *
 * Run this after extracting structured data from the raw fetched-reviews.json
 */

console.log('🔄 Merging new reviews with existing data...\n')

// Load existing data
const existingDataPath = path.join(process.cwd(), 'data', 'merged_by_vehicle.json')
const existingData = JSON.parse(fs.readFileSync(existingDataPath, 'utf-8'))

// Load new reviews (after AI extraction)
const newReviewsPath = path.join(process.cwd(), 'data', 'fetched-reviews-processed.json')

// Check if processed file exists
if (!fs.existsSync(newReviewsPath)) {
  console.log('❌ Error: fetched-reviews-processed.json not found')
  console.log('   Please run AI extraction on fetched-reviews.json first')
  console.log('   Expected file: data/fetched-reviews-processed.json')
  console.log('\n   The processed file should have this structure per review:')
  console.log('   {')
  console.log('     vehicle_slug: "toyota-camry-2018",')
  console.log('     source_name: "Electrek",')
  console.log('     source_url: "https://...",')
  console.log('     source_tier: 2,')
  console.log('     verdict: "Recommended" | "Mixed" | "Not Recommended",')
  console.log('     score: 75,')
  console.log('     excerpt: "...",')
  console.log('     pros: ["...", "...", "..."],')
  console.log('     cons: ["...", "...", "..."],')
  console.log('     sentiment: 0.5')
  console.log('   }')
  process.exit(1)
}

const newReviews = JSON.parse(fs.readFileSync(newReviewsPath, 'utf-8'))

// Track stats
let vehiclesUpdated = 0
let reviewsAdded = 0
let reviewsSkipped = 0

// Process each new review
newReviews.forEach(review => {
  const slug = review.vehicle_slug

  // Skip if vehicle doesn't exist in our database
  if (!existingData[slug]) {
    console.log(`⚠️  Skipping ${slug} - not in database`)
    reviewsSkipped++
    return
  }

  // Check if this URL already exists
  const urlExists = existingData[slug].reviews.some(r => r.source_url === review.source_url)
  if (urlExists) {
    reviewsSkipped++
    return
  }

  // Add review to vehicle
  existingData[slug].reviews.push({
    source_name: review.source_name,
    source_domain: review.source_domain || new URL(review.source_url).hostname,
    source_tier: review.source_tier || 2, // Default to tier 2 if not specified
    source_url: review.source_url,
    verdict: review.verdict,
    score: review.score,
    excerpt: review.excerpt,
    pros: review.pros || [],
    cons: review.cons || [],
    sentiment: review.sentiment || 0,
    review_year: review.review_year || null,
  })

  reviewsAdded++
  if (!vehiclesUpdated) vehiclesUpdated = 0
  vehiclesUpdated++
})

// Recalculate aggregate scores and tomatometer for updated vehicles
console.log('\n📊 Recalculating aggregate scores...\n')

Object.keys(existingData).forEach(slug => {
  const vehicle = existingData[slug]

  // Filter valid reviews (with review_year matching generation)
  const validReviews = vehicle.reviews.filter(r => {
    if (!r.review_year) return true // Include if no year specified
    const reviewYear = parseInt(r.review_year)
    const yearStart = parseInt(vehicle.year_start)
    const yearEnd = vehicle.year_end ? parseInt(vehicle.year_end) : yearStart
    return reviewYear >= yearStart && reviewYear <= yearEnd
  })

  // Recalculate aggregate score
  const tier1Reviews = validReviews.filter(r => r.source_tier === 1)
  const tier2Reviews = validReviews.filter(r => r.source_tier === 2)

  const tier1Sum = tier1Reviews.reduce((sum, r) => sum + (r.score * 1.5), 0)
  const tier2Sum = tier2Reviews.reduce((sum, r) => sum + (r.score * 1.0), 0)
  const tier1Weight = tier1Reviews.length * 1.5
  const tier2Weight = tier2Reviews.length * 1.0

  const totalWeight = tier1Weight + tier2Weight
  vehicle.aggregate_score = totalWeight > 0 ? (tier1Sum + tier2Sum) / totalWeight : 0

  // Recalculate tomatometer
  const recommendedCount = validReviews.filter(r => r.verdict === 'Recommended').length
  vehicle.tomatometer = validReviews.length > 0 ? (recommendedCount / validReviews.length) * 100 : 0

  // Update counts
  vehicle.review_count = validReviews.length
  vehicle.avg_sentiment = validReviews.length > 0
    ? validReviews.reduce((sum, r) => sum + r.sentiment, 0) / validReviews.length
    : 0
})

// Save updated data
fs.writeFileSync(existingDataPath, JSON.stringify(existingData, null, 2))

console.log('✅ Merge complete!\n')
console.log(`Stats:`)
console.log(`  Reviews added: ${reviewsAdded}`)
console.log(`  Reviews skipped (duplicates or invalid): ${reviewsSkipped}`)
console.log(`  Vehicles updated: ${vehiclesUpdated}`)
console.log(`\n📝 Updated: ${existingDataPath}`)
