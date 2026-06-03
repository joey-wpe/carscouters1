const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const pLimit = require('p-limit');
const {
  OUTLETS,
  USER_AGENT,
  MAX_CONCURRENT_OUTLETS,
  REQUEST_DELAY_MS
} = require('./lib/outlet-config');
const { fetchAllSitemapUrls, delay } = require('./lib/sitemap-parser');
const {
  buildSearchTerms,
  looksLikeReviewUrl,
  matchUrlToVehicle,
  isValidArticleUrl
} = require('./lib/url-matcher');

const prisma = new PrismaClient();

// Parse command line args
const args = process.argv.slice(2);
const limitFlag = args.find(arg => arg.startsWith('--limit'));
const limit = limitFlag ? parseInt(limitFlag.split('=')[1]) : null;

/**
 * Process a single outlet
 */
async function processOutlet(outletKey, outletConfig, vehicles, cacheDir) {
  console.log(`\n[${outletConfig.name}] Starting discovery for NEW/CURRENT vehicles...`);

  try {
    // Fetch all URLs from sitemap
    const allUrls = await fetchAllSitemapUrls(
      outletConfig.sitemapUrl,
      USER_AGENT,
      cacheDir
    );

    console.log(`  Found ${allUrls.length} total URLs in sitemap`);

    // Filter to URLs that look like reviews
    const reviewUrls = allUrls.filter(url => {
      if (!isValidArticleUrl(url)) {
        return false;
      }

      // Check URL patterns if specified
      if (outletConfig.urlPatterns && outletConfig.urlPatterns.length > 0) {
        const matchesPattern = outletConfig.urlPatterns.some(pattern =>
          url.includes(pattern)
        );
        if (!matchesPattern) {
          return false;
        }
      }

      // Check if it looks like a review
      return looksLikeReviewUrl(url, outletConfig.reviewKeywords);
    });

    console.log(`  Filtered to ${reviewUrls.length} potential review URLs`);

    // Match URLs against vehicles
    const matches = [];
    const matchedVehicleSlugs = new Set();

    for (const url of reviewUrls) {
      for (const vehicle of vehicles) {
        const match = matchUrlToVehicle(url, vehicle);

        if (match.matched) {
          matches.push({
            vehicle_slug: vehicle.slug,
            url,
            title_guess: extractTitleFromUrl(url),
            matched_via: match.matchedVia,
            confidence: match.confidence,
            extracted_year: match.extractedYear
          });
          matchedVehicleSlugs.add(vehicle.slug);
          break; // Only match to first vehicle found
        }
      }
    }

    // Dedupe URLs
    const seenUrls = new Set();
    const dedupedMatches = matches.filter(match => {
      if (seenUrls.has(match.url)) {
        return false;
      }
      seenUrls.add(match.url);
      return true;
    });

    console.log(`  Matched ${dedupedMatches.length} URLs to ${matchedVehicleSlugs.size} vehicles`);

    // Add delay for politeness
    await delay(REQUEST_DELAY_MS);

    return {
      sitemap_url: outletConfig.sitemapUrl,
      discovery_method: 'sitemap',
      urls_found: dedupedMatches.length,
      vehicles_matched: matchedVehicleSlugs.size,
      urls: dedupedMatches
    };
  } catch (error) {
    console.error(`  Error processing ${outletConfig.name}: ${error.message}`);
    throw error;
  }
}

/**
 * Extract a readable title from URL
 */
function extractTitleFromUrl(url) {
  try {
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/').filter(p => p.length > 0);
    const lastPart = pathParts[pathParts.length - 1];

    // Convert slug to title (replace hyphens with spaces, capitalize)
    return lastPart
      .replace(/-/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  } catch (error) {
    return null;
  }
}

/**
 * Print summary table
 */
function printSummary(results, vehicles) {
  console.log('\n' + '='.repeat(80));
  console.log('Discovery Summary - NEW/CURRENT VEHICLES');
  console.log('='.repeat(80));

  const totalUrls = Object.values(results.outlets).reduce(
    (sum, outlet) => sum + outlet.urls_found,
    0
  );

  const allMatchedVehicleSlugs = new Set();
  for (const outlet of Object.values(results.outlets)) {
    for (const url of outlet.urls) {
      allMatchedVehicleSlugs.add(url.vehicle_slug);
    }
  }

  // Count vehicles by review count
  const vehicleReviewCounts = {};
  for (const outlet of Object.values(results.outlets)) {
    for (const url of outlet.urls) {
      vehicleReviewCounts[url.vehicle_slug] =
        (vehicleReviewCounts[url.vehicle_slug] || 0) + 1;
    }
  }

  const vehiclesWith5Plus = Object.values(vehicleReviewCounts).filter(
    count => count >= 5
  ).length;

  const vehiclesWithZero = vehicles.length - allMatchedVehicleSlugs.size;

  console.log(`\nTotal URLs found: ${totalUrls.toLocaleString()}`);
  console.log(`Vehicles with >= 5 reviews: ${vehiclesWith5Plus} / ${vehicles.length}`);
  console.log(`Vehicles with 0 reviews: ${vehiclesWithZero} / ${vehicles.length}`);

  console.log('\nPer-outlet breakdown:');
  console.log('-'.repeat(80));
  console.log('Outlet'.padEnd(25) + 'URLs'.padStart(8) + 'Vehicles'.padStart(12) + 'Avg/Vehicle'.padStart(15));
  console.log('-'.repeat(80));

  for (const [key, outlet] of Object.entries(results.outlets)) {
    const outletName = OUTLETS[key]?.name || key;
    const avg = outlet.vehicles_matched > 0
      ? (outlet.urls_found / outlet.vehicles_matched).toFixed(2)
      : '0.00';

    console.log(
      outletName.padEnd(25) +
      outlet.urls_found.toString().padStart(8) +
      outlet.vehicles_matched.toString().padStart(12) +
      avg.padStart(15)
    );
  }

  console.log('-'.repeat(80));

  // Show vehicles with 0 reviews (top 10)
  if (vehiclesWithZero > 0) {
    const vehiclesWithZeroReviews = vehicles
      .filter(v => !allMatchedVehicleSlugs.has(v.slug))
      .slice(0, 10);

    console.log('\nVehicles with 0 reviews (top 10):');
    for (const vehicle of vehiclesWithZeroReviews) {
      console.log(`  - ${vehicle.slug}`);
    }
  }

  console.log('\n' + '='.repeat(80));
}

/**
 * Main execution
 */
async function main() {
  console.log('CarScouters Critic Review Discovery - NEW/CURRENT VEHICLES - Stage 1');
  console.log('='.repeat(80));
  console.log('NOTE: Processing NEW/CURRENT vehicles (2015-2026) from Vehicles-New sheet');
  console.log('='.repeat(80));

  // Load vehicles from database
  console.log('\nLoading NEW/CURRENT vehicles from database...');
  let vehicles = await prisma.vehicle.findMany({
    where: {
      yearEnd: {
        gte: 2015 // Filter for current-generation vehicles
      }
    },
    select: {
      slug: true,
      make: true,
      model: true,
      yearStart: true,
      yearEnd: true
    },
    orderBy: {
      make: 'asc'
    }
  });

  // Apply limit if specified
  if (limit) {
    console.log(`Using --limit=${limit}, testing with ${limit} vehicles only`);
    vehicles = vehicles.slice(0, limit);
  }

  console.log(`Loaded ${vehicles.length} NEW/CURRENT vehicles (2015+)`);

  // Set up cache directory (use separate cache for new cars)
  const cacheDir = path.join(__dirname, '..', 'tmp', 'sitemap-cache-new');
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  // Process outlets with concurrency limit
  const concurrencyLimit = pLimit(MAX_CONCURRENT_OUTLETS);
  const outletResults = {};
  const failedOutlets = [];

  const outletKeys = Object.keys(OUTLETS);
  console.log(`\nProcessing ${outletKeys.length} outlets (max ${MAX_CONCURRENT_OUTLETS} concurrent)...`);

  const promises = outletKeys.map(key =>
    concurrencyLimit(async () => {
      try {
        outletResults[key] = await processOutlet(
          key,
          OUTLETS[key],
          vehicles,
          cacheDir
        );
      } catch (error) {
        console.error(`\n[${OUTLETS[key].name}] Failed: ${error.message}`);
        failedOutlets.push(OUTLETS[key].name);
      }
    })
  );

  await Promise.all(promises);

  // Build results object
  const results = {
    metadata: {
      generated_at: new Date().toISOString(),
      data_source: 'NEW/CURRENT vehicles (2015-2026)',
      total_urls: Object.values(outletResults).reduce(
        (sum, outlet) => sum + outlet.urls_found,
        0
      ),
      outlets_processed: Object.keys(outletResults).length,
      outlets_failed: failedOutlets,
      vehicle_count: vehicles.length
    },
    outlets: outletResults
  };

  // Write results to JSON (separate file for new cars)
  const outputPath = path.join(__dirname, '..', 'data', 'review-urls-new.json');
  const outputDir = path.dirname(outputPath);

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));

  console.log(`\nResults written to: ${outputPath}`);

  // Print summary
  printSummary(results, vehicles);

  await prisma.$disconnect();
}

main().catch(error => {
  console.error('Fatal error:', error);
  prisma.$disconnect();
  process.exit(1);
});
