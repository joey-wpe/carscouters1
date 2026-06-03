#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const singleGenSlugs = JSON.parse(fs.readFileSync('single-gen-vehicles.json', 'utf8'));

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

const verified = [];
const needsCuration = [];
const noReviews = [];

// Check each single-gen vehicle
for (const slug of singleGenSlugs) {
  const vehicle = data[slug];
  if (!vehicle) {
    console.log(`⚠️  ${slug} not found in data`);
    continue;
  }

  const reviews = vehicle.reviews || [];

  if (reviews.length === 0) {
    noReviews.push(slug);
    continue;
  }

  // Check first review as spot-check
  const review = reviews[0];
  const domain = review.source_domain || review.source_url?.match(/https?:\/\/([^\/]+)/)?.[1] || '';

  // Check 1: Is source approved?
  const isApproved = approvedDomains.some(d => domain.includes(d));

  // Check 2: Is review year within generation range?
  let yearValid = true;
  if (review.review_year) {
    const reviewYear = parseInt(review.review_year);
    const yearStart = vehicle.year_start;
    const yearEnd = vehicle.year_end || 2026; // undefined = current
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

console.log('📊 Single-Generation Review Verification:');
console.log(`Total single-gen vehicles: ${singleGenSlugs.length}`);
console.log(`✅ Verified (reviews look good): ${verified.length}`);
console.log(`🔴 Need curation (failed checks): ${needsCuration.length}`);
console.log(`⚪ No reviews in data: ${noReviews.length}`);
console.log();

console.log('✅ Sample verified vehicles:');
verified.slice(0, 10).forEach(v => {
  console.log(`  ${v.make} ${v.model} (${v.yearRange}) - ${v.reviewCount} reviews, spot-checked: ${v.spotCheckSource}`);
});

console.log();
console.log('🔴 Vehicles needing curation:');
needsCuration.slice(0, 10).forEach(v => {
  console.log(`  ${v.make} ${v.model} (${v.yearRange}) - ${v.reason}`);
});

// Write results
fs.writeFileSync('verified-single-gen.json', JSON.stringify(verified, null, 2));
fs.writeFileSync('needs-curation-single-gen.json', JSON.stringify(needsCuration, null, 2));

console.log();
console.log('✅ Written results to verified-single-gen.json and needs-curation-single-gen.json');
