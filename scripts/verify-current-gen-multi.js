#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const currentGenSlugs = JSON.parse(fs.readFileSync('current-gen-multi.json', 'utf8'));

// 18 approved sources
const approvedDomains = [
  'consumerreports.org',
  'caranddriver.com',
  'motortrend.com',
  'roadandtrack.com',
  'automobilemag.com',
  'autoblog.com',
  'insideline.com',
  'edmunds.com',
  'thedrive.com',
  'jalopnik.com',
  'whatcar.com',
  'autoexpress.co.uk',
  'autocar.co.uk',
  'evo.co.uk',
  'topgear.com',
  'cnet.com',
  'thecarconnection.com',
  'kbb.com'
];

// Priority spot-check examples
const priorityChecks = [
  'bmw-m4-g82',
  'bmw-m3-g80',
  'honda-civic-2016-2.0',
  'toyota-supra-a90',
  'mazda-cx5-2017'
];

const verified = [];
const needsCuration = [];
const noReviews = [];

console.log('🔍 PRIORITY SPOT-CHECKS:');
console.log('═══════════════════════════════════════════════════════════');

// First check priority examples
for (const slug of priorityChecks) {
  if (!currentGenSlugs.includes(slug)) {
    console.log(`⚠️  ${slug} not in current-gen list, skipping`);
    continue;
  }

  const vehicle = data[slug];
  if (!vehicle) {
    console.log(`⚠️  ${slug} not found in data`);
    continue;
  }

  const reviews = vehicle.reviews || [];

  console.log();
  console.log(`Checking: ${vehicle.make} ${vehicle.model} (${vehicle.year_start}-${vehicle.year_end || 'current'})`);
  console.log(`  Reviews: ${reviews.length}`);

  if (reviews.length === 0) {
    console.log('  ❌ No reviews');
    continue;
  }

  // Spot-check first review
  const review = reviews[0];
  const domain = review.source_domain || review.source_url?.match(/https?:\/\/([^\/]+)/)?.[1] || '';

  const isApproved = approvedDomains.some(d => domain.includes(d));

  let yearValid = true;
  if (review.review_year) {
    const reviewYear = parseInt(review.review_year);
    const yearStart = vehicle.year_start;
    const yearEnd = vehicle.year_end || 2026;
    yearValid = reviewYear >= yearStart && reviewYear <= yearEnd;
  }

  console.log(`  Source: ${review.source_name} (${domain})`);
  console.log(`  Review year: ${review.review_year}`);
  console.log(`  ✓ Approved source: ${isApproved ? 'YES' : 'NO'}`);
  console.log(`  ✓ Year in range: ${yearValid ? 'YES' : 'NO'}`);
  console.log(`  Result: ${isApproved && yearValid ? '✅ PASS' : '❌ FAIL'}`);
}

console.log();
console.log('═══════════════════════════════════════════════════════════');
console.log('🔄 BATCH VERIFICATION (All Current-Gen Multi-Gen Vehicles):');
console.log('═══════════════════════════════════════════════════════════');
console.log();

// Now batch-check all current-gen multi-gen vehicles
for (const slug of currentGenSlugs) {
  const vehicle = data[slug];
  if (!vehicle) continue;

  const reviews = vehicle.reviews || [];

  if (reviews.length === 0) {
    noReviews.push(slug);
    continue;
  }

  // Spot-check first review
  const review = reviews[0];
  const domain = review.source_domain || review.source_url?.match(/https?:\/\/([^\/]+)/)?.[1] || '';

  const isApproved = approvedDomains.some(d => domain.includes(d));

  let yearValid = true;
  if (review.review_year) {
    const reviewYear = parseInt(review.review_year);
    const yearStart = vehicle.year_start;
    const yearEnd = vehicle.year_end || 2026;
    yearValid = reviewYear >= yearStart && reviewYear <= yearEnd;
  }

  if (isApproved && yearValid) {
    verified.push({
      slug,
      make: vehicle.make,
      model: vehicle.model,
      yearRange: `${vehicle.year_start}-${vehicle.year_end || 'current'}`,
      reviewCount: reviews.length,
      spotCheckSource: review.source_name,
      spotCheckYear: review.review_year
    });
  } else {
    needsCuration.push({
      slug,
      make: vehicle.make,
      model: vehicle.model,
      yearRange: `${vehicle.year_start}-${vehicle.year_end || 'current'}`,
      reason: !isApproved ? `Unapproved source: ${domain}` : `Year mismatch: ${review.review_year}`,
      reviewCount: reviews.length
    });
  }
}

console.log('📊 Current-Gen Multi-Gen Verification Results:');
console.log(`Total current-gen multi-gen: ${currentGenSlugs.length}`);
console.log(`✅ Verified (reviews look good): ${verified.length}`);
console.log(`🔴 Need curation (failed checks): ${needsCuration.length}`);
console.log(`⚪ No reviews in data: ${noReviews.length}`);
console.log();

console.log('✅ Sample verified current-gen vehicles:');
verified.slice(0, 15).forEach(v => {
  console.log(`  ${v.make} ${v.model} (${v.yearRange}) - ${v.reviewCount} reviews, spot: ${v.spotCheckSource}`);
});

if (needsCuration.length > 0) {
  console.log();
  console.log('🔴 Failed verification (still need curation):');
  needsCuration.slice(0, 10).forEach(v => {
    console.log(`  ${v.make} ${v.model} (${v.yearRange}) - ${v.reason}`);
  });
}

// Write results
fs.writeFileSync('verified-current-gen-multi.json', JSON.stringify(verified, null, 2));
fs.writeFileSync('needs-curation-current-gen-multi.json', JSON.stringify(needsCuration, null, 2));

console.log();
console.log('✅ Results written to:');
console.log('   - verified-current-gen-multi.json');
console.log('   - needs-curation-current-gen-multi.json');
