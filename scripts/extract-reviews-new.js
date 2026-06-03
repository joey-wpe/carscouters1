require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pLimit = require('p-limit');

const GROQ_API_KEY = process.env.GROQ_API_KEY || '';

if (!GROQ_API_KEY) {
  console.error('Error: GROQ_API_KEY not found in environment variables.');
  console.error('Please add your API key to the .env file:');
  console.error('  GROQ_API_KEY="gsk_..."');
  console.error('\nGet your key at: https://console.groq.com/keys');
  process.exit(1);
}

// Parse command line args
const args = process.argv.slice(2);
const limitFlag = args.find(arg => arg.startsWith('--limit'));
const limit = limitFlag ? parseInt(limitFlag.split('=')[1]) : null;

const MAX_CONCURRENT = 2; // Concurrent API calls (Groq: 30 req/min limit)
const BATCH_SAVE_INTERVAL = 50; // Save progress every N reviews
const REQUEST_DELAY_MS = 2500; // Delay between requests (Groq: 30/min = 1 every 2s)

/**
 * Check if article title mentions the expected vehicle make/model
 * Prevents extracting from obviously wrong matches (e.g., Tesla articles matched to Lexus)
 */
function isTitleRelevant(title, vehicleSlug) {
  if (!title) return true; // If no title, proceed (benefit of doubt)

  const normalizedTitle = title.toLowerCase();
  const slugParts = vehicleSlug.toLowerCase().split('-');

  // Extract make and model from slug
  // Format: make-model-year or make-model-variant
  const make = slugParts[0];
  const model = slugParts[1];

  // Check if title contains the make OR the model (with word boundaries)
  const makeRegex = new RegExp(`\\b${make}\\b`, 'i');
  const modelRegex = new RegExp(`\\b${model}\\b`, 'i');

  const hasMake = makeRegex.test(normalizedTitle);
  const hasModel = modelRegex.test(normalizedTitle);

  // For short/common model names (2 chars or less), require BOTH make AND model
  // Prevents "ES" from matching "Formula Es" or "GT" matching "GTI"
  if (model.length <= 2) {
    return hasMake && hasModel;
  }

  // For longer model names, either make OR model is sufficient
  return hasMake || hasModel;
}

/**
 * Extract sentiment, key points, and scores from review content
 * Using direct Anthropic API
 */
async function extractReviewInsights(review) {
  // Skip extraction if title doesn't mention the expected vehicle
  if (!isTitleRelevant(review.title, review.vehicle_slug)) {
    return {
      status: 'skipped',
      reason: 'Title does not mention expected vehicle make/model',
      title: review.title,
      expected_vehicle: review.vehicle_slug
    };
  }
  const prompt = `Analyze this automotive review and extract structured insights.

Vehicle: ${review.vehicle_slug}
Outlet: ${review.outlet}
Title: ${review.title || 'N/A'}

Review Content:
${review.full_content || review.excerpt}

Please analyze this review and provide JSON with:
1. overall_sentiment: positive, neutral, or negative
2. sentiment_score: -1.0 (very negative) to 1.0 (very positive)
3. reliability_mentions: List any reliability/dependability mentions (brief)
4. performance_mentions: List any performance/handling mentions (brief)
5. comfort_mentions: List any comfort/convenience mentions (brief)
6. value_mentions: List any value/pricing mentions (brief)
7. key_strengths: Top 3 strengths mentioned (brief list)
8. key_weaknesses: Top 3 weaknesses mentioned (brief list)
9. recommendation: Would reviewer recommend this vehicle? yes/no/maybe
10. rating_if_available: Numeric rating if mentioned (1-10 scale, or null)

Return only valid JSON, no additional text.`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.1,
        max_tokens: 1024
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      return {
        status: 'api_error',
        error: `HTTP ${response.status}: ${errorData}`
      };
    }

    const data = await response.json();

    // Extract text from Groq response (OpenAI-compatible format)
    let responseText = data.choices?.[0]?.message?.content || '';

    // Strip markdown code fences if present (LLMs often wrap JSON in ```json ... ```)
    responseText = responseText.replace(/^```json\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim();

    // Parse JSON from response
    try {
      const insights = JSON.parse(responseText);
      return {
        status: 'success',
        insights
      };
    } catch (e) {
      return {
        status: 'parse_error',
        raw_response: responseText,
        error: e.message
      };
    }
  } catch (error) {
    return {
      status: 'api_error',
      error: error.message
    };
  }
}

/**
 * Load progress from file
 */
function loadProgress() {
  const progressPath = path.join(__dirname, '..', 'tmp', 'extract-progress-new.json');

  if (fs.existsSync(progressPath)) {
    console.log('Found existing progress file, resuming...');
    const progress = JSON.parse(fs.readFileSync(progressPath, 'utf-8'));
    return new Set(progress.processedUrls || []);
  }

  return new Set();
}

/**
 * Save progress to file
 */
function saveProgress(processedUrls, results) {
  const progressPath = path.join(__dirname, '..', 'tmp', 'extract-progress-new.json');
  const progressDir = path.dirname(progressPath);

  if (!fs.existsSync(progressDir)) {
    fs.mkdirSync(progressDir, { recursive: true });
  }

  fs.writeFileSync(progressPath, JSON.stringify({
    processedUrls: Array.from(processedUrls),
    resultsCount: results.length,
    lastSaved: new Date().toISOString()
  }, null, 2));
}

/**
 * Main execution
 */
async function main() {
  console.log('CarScouters Review Extraction - NEW/CURRENT VEHICLES - Stage 3');
  console.log('='.repeat(80));
  console.log('NOTE: Processing NEW/CURRENT vehicles (2015-2026)');
  console.log('='.repeat(80));

  // Load reviews (from new cars fetch)
  const inputPath = path.join(__dirname, '..', 'data', 'fetched-reviews-new.json');

  if (!fs.existsSync(inputPath)) {
    console.error('Error: fetched-reviews-new.json not found. Run fetch-reviews-new.js first.');
    process.exit(1);
  }

  const reviewData = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
  console.log(`Loaded ${reviewData.reviews.length} reviews from fetch stage`);

  let reviews = reviewData.reviews.filter(r => r.status === 'success');
  console.log(`Processing ${reviews.length} successful reviews (skipping failed/low_quality)`);

  // Apply limit if specified
  if (limit) {
    console.log(`Using --limit=${limit}, processing first ${limit} reviews only`);
    reviews = reviews.slice(0, limit);
  }

  // Load progress
  const processedUrls = loadProgress();
  const remaining = reviews.filter(r => !processedUrls.has(r.url)).length;
  console.log(`Resume: ${processedUrls.size} already processed, ${remaining} remaining\n`);

  // Filter to unprocessed reviews
  reviews = reviews.filter(r => !processedUrls.has(r.url));

  const results = [];
  const concurrencyLimit = pLimit(MAX_CONCURRENT);
  let processedCount = 0;

  console.log(`Extracting insights from ${reviews.length} reviews...`);
  console.log('='.repeat(80));

  // Helper function for delay
  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  // Process all reviews with concurrency limit
  const promises = reviews.map(review =>
    concurrencyLimit(async () => {
      // Add delay to respect rate limits
      await delay(REQUEST_DELAY_MS);
      const extraction = await extractReviewInsights(review);

      const result = {
        url: review.url,
        vehicle_slug: review.vehicle_slug,
        outlet: review.outlet,
        title: review.title,
        extraction_status: extraction.status,
        ...extraction
      };

      results.push(result);
      processedUrls.add(review.url);
      processedCount++;

      // Log progress
      let status;
      if (extraction.status === 'success') {
        status = '✓';
      } else if (extraction.status === 'skipped') {
        status = '⊘'; // Skip symbol
      } else {
        status = '✗';
      }
      console.log(`[${processedCount}/${reviews.length}] ${status} ${review.vehicle_slug}`);

      // Save progress every N reviews
      if (processedCount % BATCH_SAVE_INTERVAL === 0) {
        saveProgress(processedUrls, results);
        console.log(`  (saved progress: ${processedCount} processed)`);
      }
    })
  );

  await Promise.all(promises);

  // Calculate stats
  const successCount = results.filter(r => r.extraction_status === 'success').length;
  const parseErrorCount = results.filter(r => r.extraction_status === 'parse_error').length;
  const apiErrorCount = results.filter(r => r.extraction_status === 'api_error').length;
  const skippedCount = results.filter(r => r.extraction_status === 'skipped').length;

  const stats = {
    total_processed: results.length,
    successful: successCount,
    skipped: skippedCount,
    parse_errors: parseErrorCount,
    api_errors: apiErrorCount,
    success_rate: ((successCount / results.length) * 100).toFixed(1)
  };

  // Count sentiment distribution
  const sentimentCounts = {
    positive: 0,
    neutral: 0,
    negative: 0,
    unknown: 0
  };

  for (const result of results) {
    if (result.insights && result.insights.overall_sentiment) {
      sentimentCounts[result.insights.overall_sentiment]++;
    } else {
      sentimentCounts.unknown++;
    }
  }

  // Build output
  const output = {
    metadata: {
      generated_at: new Date().toISOString(),
      data_source: 'NEW/CURRENT vehicles (2015-2026)',
      total_reviews_processed: reviewData.reviews.length,
      successful_reviews_used: reviews.length,
      extraction_results: stats,
      sentiment_distribution: sentimentCounts
    },
    extractions: results
  };

  // Write results (separate file for new cars)
  const outputPath = path.join(__dirname, '..', 'data', 'extracted-reviews-new.json');
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));

  console.log('\n' + '='.repeat(80));
  console.log('Extraction Complete - NEW/CURRENT VEHICLES');
  console.log('='.repeat(80));

  console.log(`\nResults written to: ${outputPath}`);

  // Print summary
  printSummary(stats, sentimentCounts);

  // Clean up progress file on success
  const progressPath = path.join(__dirname, '..', 'tmp', 'extract-progress-new.json');
  if (fs.existsSync(progressPath)) {
    fs.unlinkSync(progressPath);
    console.log('\nProgress file cleaned up');
  }
}

/**
 * Print summary
 */
function printSummary(stats, sentimentCounts) {
  console.log(`\nTotal processed: ${stats.total_processed}`);
  console.log(`Successful: ${stats.successful} (${stats.success_rate}%)`);
  console.log(`Skipped (irrelevant title): ${stats.skipped}`);
  console.log(`Parse errors: ${stats.parse_errors}`);
  console.log(`API errors: ${stats.api_errors}`);

  console.log('\nSentiment Distribution:');
  console.log(`  Positive: ${sentimentCounts.positive}`);
  console.log(`  Neutral: ${sentimentCounts.neutral}`);
  console.log(`  Negative: ${sentimentCounts.negative}`);
  console.log(`  Unknown: ${sentimentCounts.unknown}`);

  const positivePercent = ((sentimentCounts.positive / (sentimentCounts.positive + sentimentCounts.neutral + sentimentCounts.negative)) * 100).toFixed(1);
  console.log(`\nPositive sentiment: ${positivePercent}%`);

  console.log('\n' + '='.repeat(80));
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
