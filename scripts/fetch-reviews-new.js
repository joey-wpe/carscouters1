const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { Readability } = require('@mozilla/readability');
const pLimit = require('p-limit');
const pRetry = require('p-retry');

// Constants
const USER_AGENT = 'CarScouters/1.0 (+https://carscouters.com; research bot)';
const MAX_CONCURRENT_DOMAINS = 5;
const BASE_DELAY_MS = 3000;
const MAX_CONTENT_LENGTH = 8000;
const EXCERPT_LENGTH = 500;
const MIN_CONTENT_LENGTH = 500;
const PROGRESS_SAVE_INTERVAL = 50;

// Parse command line args
const args = process.argv.slice(2);
const limitFlag = args.find(arg => arg.startsWith('--limit'));
const limit = limitFlag ? parseInt(limitFlag.split('=')[1]) : null;

/**
 * Delay helper
 */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Extract domain from URL
 */
function getDomain(url) {
  try {
    return new URL(url).hostname;
  } catch (error) {
    return null;
  }
}

/**
 * Load progress from file
 */
function loadProgress() {
  const progressPath = path.join(__dirname, '..', 'tmp', 'fetch-progress-new.json');

  if (fs.existsSync(progressPath)) {
    console.log('Found existing progress file, resuming...');
    const progress = JSON.parse(fs.readFileSync(progressPath, 'utf-8'));
    return new Set(progress.completedUrls || []);
  }

  return new Set();
}

/**
 * Save progress to file
 */
function saveProgress(completedUrls) {
  const progressPath = path.join(__dirname, '..', 'tmp', 'fetch-progress-new.json');
  const progressDir = path.dirname(progressPath);

  if (!fs.existsSync(progressDir)) {
    fs.mkdirSync(progressDir, { recursive: true });
  }

  fs.writeFileSync(progressPath, JSON.stringify({
    completedUrls: Array.from(completedUrls),
    lastSaved: new Date().toISOString()
  }, null, 2));
}

/**
 * Fetch a single review URL
 */
async function fetchReview(url, vehicleSlug, outlet) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Cache-Control': 'no-cache'
      },
      signal: AbortSignal.timeout(30000) // 30 second timeout
    });

    if (!response.ok) {
      return {
        vehicle_slug: vehicleSlug,
        outlet,
        url,
        status: 'failed',
        error: `HTTP ${response.status}`,
        fetched_at: new Date().toISOString()
      };
    }

    // Get HTML content
    const html = await response.text();

    // Parse with JSDOM and extract with Readability
    const dom = new JSDOM(html, { url });
    const reader = new Readability(dom.window.document);
    const article = reader.parse();

    if (!article) {
      return {
        vehicle_slug: vehicleSlug,
        outlet,
        url,
        status: 'failed',
        error: 'Readability parsing failed',
        fetched_at: new Date().toISOString()
      };
    }

    // Extract clean text content
    const fullContent = article.textContent || '';

    // Quality checks
    const qualityIssues = checkContentQuality(fullContent);

    if (qualityIssues.length > 0) {
      return {
        vehicle_slug: vehicleSlug,
        outlet,
        url,
        status: 'low_quality',
        error: qualityIssues.join('; '),
        title: article.title || null,
        content_length: fullContent.length,
        fetched_at: new Date().toISOString()
      };
    }

    // Truncate content to max length
    const truncatedContent = fullContent.slice(0, MAX_CONTENT_LENGTH);
    const excerpt = fullContent.slice(0, EXCERPT_LENGTH);

    return {
      vehicle_slug: vehicleSlug,
      outlet,
      url,
      status: 'success',
      title: article.title || null,
      author: article.byline || null,
      published_at: article.publishedTime || null,
      excerpt,
      content_length: fullContent.length,
      full_content: truncatedContent,
      fetched_at: new Date().toISOString()
    };

  } catch (error) {
    // Check if it's a timeout or network error
    let errorMsg = error.message;
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      errorMsg = 'Timeout';
    }

    return {
      vehicle_slug: vehicleSlug,
      outlet,
      url,
      status: 'failed',
      error: errorMsg,
      fetched_at: new Date().toISOString()
    };
  }
}

/**
 * Check content quality
 */
function checkContentQuality(content) {
  const issues = [];

  // Check minimum length
  if (content.length < MIN_CONTENT_LENGTH) {
    issues.push(`Too short (${content.length} chars)`);
  }

  // Check if content starts with HTML (parsing failed)
  if (content.trim().startsWith('<')) {
    issues.push('HTML not parsed');
  }

  // Check for paywall/navigation indicators in first 200 chars
  const firstChars = content.slice(0, 200).toLowerCase();
  const badIndicators = [
    'skip to main content',
    'subscribe to continue',
    'subscription required',
    'sign up to read',
    'login to view',
    'this content is restricted'
  ];

  for (const indicator of badIndicators) {
    if (firstChars.includes(indicator)) {
      issues.push('Paywall/navigation detected');
      break;
    }
  }

  return issues;
}

/**
 * Process all URLs for a single domain with rate limiting
 */
async function processDomain(domain, urlBatch, domainState, completedUrls) {
  console.log(`\n[${domain}] Processing ${urlBatch.length} URLs (NEW/CURRENT vehicles)...`);

  let currentDelay = domainState.delay;
  let consecutiveFailures = 0;

  for (const item of urlBatch) {
    // Skip if already completed
    if (completedUrls.has(item.url)) {
      console.log(`  Skipping (already completed): ${item.url}`);
      continue;
    }

    // Check if domain is paused
    if (domainState.pausedUntil && Date.now() < domainState.pausedUntil) {
      const waitMs = domainState.pausedUntil - Date.now();
      console.log(`  [${domain}] Paused, waiting ${Math.round(waitMs / 1000)}s...`);
      await delay(waitMs);
      domainState.pausedUntil = null;
    }

    // Check if domain should be abandoned
    if (domainState.totalFailures >= 10) {
      console.log(`  [${domain}] Abandoned (too many failures)`);
      break;
    }

    // Add delay before request
    await delay(currentDelay);

    console.log(`  Fetching: ${item.url}`);
    const result = await fetchReview(item.url, item.vehicleSlug, item.outlet);

    // Update state based on result
    if (result.status === 'success') {
      consecutiveFailures = 0;
      currentDelay = Math.max(BASE_DELAY_MS, currentDelay * 0.9); // Gradually reduce delay
    } else {
      consecutiveFailures++;
      domainState.totalFailures++;

      // Handle 429/503 specially
      if (result.error && (result.error.includes('429') || result.error.includes('503'))) {
        currentDelay = Math.min(currentDelay * 2, 30000); // Double delay, max 30s
        console.log(`  Rate limited, increasing delay to ${currentDelay}ms`);
      }

      // Pause domain after 3 consecutive failures
      if (consecutiveFailures >= 3) {
        domainState.pausedUntil = Date.now() + (5 * 60 * 1000); // 5 minutes
        console.log(`  [${domain}] Pausing for 5 minutes after ${consecutiveFailures} consecutive failures`);
      }
    }

    // Store result and mark as completed
    domainState.results.push(result);
    completedUrls.add(item.url);

    // Log progress
    console.log(`    → ${result.status}: ${result.title || '(no title)'}`);
  }

  domainState.delay = currentDelay;
  console.log(`[${domain}] Complete: ${urlBatch.length} URLs processed`);
}

/**
 * Main execution
 */
async function main() {
  console.log('CarScouters Critic Review Fetch - NEW/CURRENT VEHICLES - Stage 2');
  console.log('='.repeat(80));
  console.log('NOTE: Processing NEW/CURRENT vehicles (2015-2026)');
  console.log('='.repeat(80));

  // Load review URLs (from new cars discovery)
  const inputPath = path.join(__dirname, '..', 'data', 'review-urls-new.json');

  if (!fs.existsSync(inputPath)) {
    console.error('Error: review-urls-new.json not found. Run discover-reviews-new.js first.');
    process.exit(1);
  }

  const reviewData = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
  console.log(`Loaded ${reviewData.metadata.total_urls} URLs from discovery phase`);

  // Flatten into queue with outlet and vehicle info
  let queue = [];
  for (const [outletKey, outletData] of Object.entries(reviewData.outlets)) {
    for (const urlItem of outletData.urls) {
      queue.push({
        url: urlItem.url,
        vehicleSlug: urlItem.vehicle_slug,
        outlet: outletKey,
        domain: getDomain(urlItem.url)
      });
    }
  }

  // Apply limit if specified
  if (limit) {
    console.log(`Using --limit=${limit}, testing with ${limit} URLs only`);
    queue = queue.slice(0, limit);
  }

  console.log(`Queue: ${queue.length} URLs to fetch`);

  // Load progress
  const completedUrls = loadProgress();
  const remaining = queue.filter(item => !completedUrls.has(item.url)).length;
  console.log(`Resume: ${completedUrls.size} already completed, ${remaining} remaining`);

  // Group by domain
  const domainGroups = {};
  for (const item of queue) {
    if (!domainGroups[item.domain]) {
      domainGroups[item.domain] = [];
    }
    domainGroups[item.domain].push(item);
  }

  console.log(`Grouped into ${Object.keys(domainGroups).length} domains`);

  // Process domains with concurrency limit
  const domainLimit = pLimit(MAX_CONCURRENT_DOMAINS);
  const domainStates = {};

  // Initialize domain states
  for (const domain of Object.keys(domainGroups)) {
    domainStates[domain] = {
      delay: BASE_DELAY_MS,
      totalFailures: 0,
      pausedUntil: null,
      results: []
    };
  }

  // Process all domains in parallel (with concurrency limit)
  console.log(`\nProcessing domains (max ${MAX_CONCURRENT_DOMAINS} concurrent)...`);

  const promises = Object.entries(domainGroups).map(([domain, urlBatch]) =>
    domainLimit(async () => {
      await processDomain(domain, urlBatch, domainStates[domain], completedUrls);
    })
  );

  await Promise.all(promises);

  // Collect all results
  const allResults = [];
  for (const state of Object.values(domainStates)) {
    allResults.push(...state.results);
  }

  // Calculate stats
  const stats = {
    total_attempted: queue.length,
    total_succeeded: allResults.filter(r => r.status === 'success').length,
    total_low_quality: allResults.filter(r => r.status === 'low_quality').length,
    total_failed: allResults.filter(r => r.status === 'failed').length
  };

  // Count errors by type
  const errorsByType = {};
  for (const result of allResults) {
    if (result.status === 'failed' || result.status === 'low_quality') {
      const errorType = result.error || 'Unknown';
      errorsByType[errorType] = (errorsByType[errorType] || 0) + 1;
    }
  }

  // Count errors by outlet
  const errorsByOutlet = {};
  for (const result of allResults) {
    if (result.status === 'failed') {
      errorsByOutlet[result.outlet] = (errorsByOutlet[result.outlet] || 0) + 1;
    }
  }

  // Build output
  const output = {
    metadata: {
      generated_at: new Date().toISOString(),
      data_source: 'NEW/CURRENT vehicles (2015-2026)',
      ...stats,
      errors_by_outlet: errorsByOutlet
    },
    reviews: allResults
  };

  // Write results (separate file for new cars)
  const outputPath = path.join(__dirname, '..', 'data', 'fetched-reviews-new.json');
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));

  console.log(`\nResults written to: ${outputPath}`);

  // Print summary
  printSummary(stats, errorsByType, errorsByOutlet);

  // Clean up progress file on success
  const progressPath = path.join(__dirname, '..', 'tmp', 'fetch-progress-new.json');
  if (fs.existsSync(progressPath)) {
    fs.unlinkSync(progressPath);
    console.log('\nProgress file cleaned up');
  }
}

/**
 * Print summary
 */
function printSummary(stats, errorsByType, errorsByOutlet) {
  console.log('\n' + '='.repeat(80));
  console.log('Fetch Summary - NEW/CURRENT VEHICLES');
  console.log('='.repeat(80));

  const successRate = ((stats.total_succeeded / stats.total_attempted) * 100).toFixed(1);

  console.log(`\nTotal attempted: ${stats.total_attempted}`);
  console.log(`Successful: ${stats.total_succeeded} (${successRate}%)`);
  console.log(`Low quality: ${stats.total_low_quality}`);
  console.log(`Failed: ${stats.total_failed}`);

  if (Object.keys(errorsByType).length > 0) {
    console.log('\nFailures by reason:');
    for (const [error, count] of Object.entries(errorsByType)) {
      console.log(`  ${error}: ${count}`);
    }
  }

  if (Object.keys(errorsByOutlet).length > 0) {
    console.log('\nFailures by outlet:');
    for (const [outlet, count] of Object.entries(errorsByOutlet)) {
      console.log(`  ${outlet}: ${count}`);
    }
  }

  console.log('\n' + '='.repeat(80));
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
