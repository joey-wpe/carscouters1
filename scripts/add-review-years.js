const fs = require('fs')
const path = require('path')

// Load the merged_by_vehicle.json file
const dataPath = path.join(process.cwd(), 'data', 'merged_by_vehicle.json')
const reviewData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'))

// Extract year from text using regex
function extractYearFromText(text) {
  if (!text) return null

  // Look for patterns like "2024 Camry" or "The 2012 Toyota" or "2026 model"
  const yearPattern = /\b(20\d{2})\b/g
  const matches = text.match(yearPattern)

  if (!matches) return null

  // Convert to numbers and filter to reasonable range (2000-2026)
  const years = matches
    .map(y => parseInt(y))
    .filter(y => y >= 2000 && y <= 2026)

  if (years.length === 0) return null

  // Return the most common year, or first if all unique
  const yearCounts = {}
  years.forEach(y => {
    yearCounts[y] = (yearCounts[y] || 0) + 1
  })

  const sortedYears = Object.keys(yearCounts).sort((a, b) => yearCounts[b] - yearCounts[a])
  return parseInt(sortedYears[0])
}

// Process each vehicle
let totalReviews = 0
let reviewsWithExtractedYear = 0
let reviewsWithFallbackYear = 0

console.log('Processing reviews to extract model years...\n')

Object.keys(reviewData).forEach(slug => {
  const vehicle = reviewData[slug]
  const yearEnd = parseInt(vehicle.year_start) // Use year_start as most likely reviewed year

  if (!vehicle.reviews || vehicle.reviews.length === 0) return

  vehicle.reviews.forEach(review => {
    totalReviews++

    // Combine excerpt, pros, and cons for year extraction
    const textToScan = [
      review.excerpt || '',
      ...(review.pros || []),
      ...(review.cons || [])
    ].join(' ')

    // Try to extract year from text
    const extractedYear = extractYearFromText(textToScan)

    if (extractedYear) {
      review.review_year = extractedYear
      reviewsWithExtractedYear++
    } else {
      // Fallback to year_end (most current year of generation)
      review.review_year = yearEnd
      reviewsWithFallbackYear++
    }
  })
})

// Save the updated data
fs.writeFileSync(dataPath, JSON.stringify(reviewData, null, 2))

console.log('✓ Processing complete!')
console.log(`\nStats:`)
console.log(`  Total reviews: ${totalReviews}`)
console.log(`  Years extracted from text: ${reviewsWithExtractedYear} (${((reviewsWithExtractedYear/totalReviews)*100).toFixed(1)}%)`)
console.log(`  Fallback to generation year: ${reviewsWithFallbackYear} (${((reviewsWithFallbackYear/totalReviews)*100).toFixed(1)}%)`)
console.log(`\n✓ Updated ${dataPath}`)
