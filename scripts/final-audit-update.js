#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const singleGenVerified = JSON.parse(fs.readFileSync('verified-single-gen.json', 'utf8'));
const currentGenVerified = JSON.parse(fs.readFileSync('verified-current-gen-multi.json', 'utf8'));
const olderGenSlugs = JSON.parse(fs.readFileSync('older-gen-multi.json', 'utf8'));

// 15 hand-curated vehicles from batches
const handCurated = [
  'nissan-altima-2019-2.5',
  'hyundai-sonata-2020-2.5',
  'subaru-legacy-2020-2.5',
  'mazda-mazda3-2019-2.5',
  'honda-civic-2016-2.0',
  'mazda-cx5-2017',
  'honda-crv-2017-1.5t',
  'toyota-rav4-2019-2.5',
  'toyota-tacoma-2016-3.5',
  'ford-f150-2021-3.5t',
  'hyundai-ioniq5-2022',
  'lexus-is-f-2008',
  'bmw-m2-f87'
];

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

const verifiedSlugs = new Set([
  ...singleGenVerified.map(v => v.slug),
  ...currentGenVerified.map(v => v.slug)
]);

let curated = 0;
let verified = 0;
let needsCuration = 0;
let insufficient = 0;

for (const [slug, vehicle] of Object.entries(data)) {
  const reviews = vehicle.reviews || [];

  // Count approved reviews
  const approvedReviews = reviews.filter(r => {
    const domain = r.source_domain || r.source_url?.match(/https?:\/\/([^\/]+)/)?.[1] || '';
    return approvedDomains.some(d => domain.includes(d));
  });

  if (handCurated.includes(slug)) {
    vehicle.curation_status = 'curated';
    curated++;
  } else if (verifiedSlugs.has(slug)) {
    vehicle.curation_status = 'verified';
    verified++;
  } else if (approvedReviews.length < 3) {
    vehicle.curation_status = 'insufficient_data';
    insufficient++;
  } else {
    vehicle.curation_status = 'needs_curation';
    needsCuration++;
  }
}

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));

console.log('═══════════════════════════════════════════════════════════');
console.log('📊 FINAL AUDIT REPORT (After Current-Gen Verification)');
console.log('═══════════════════════════════════════════════════════════');
console.log();
console.log('📈 UPDATED COVERAGE:');
console.log(`  Total vehicles: ${Object.keys(data).length}`);
console.log(`  ✅ Covered (no work needed): ${curated + verified} (${Math.round((curated + verified) / Object.keys(data).length * 100)}%)`);
console.log(`     - Hand-curated (v2): ${curated}`);
console.log(`     - Verified (single-gen): ${singleGenVerified.length}`);
console.log(`     - Verified (current-gen multi-gen): ${currentGenVerified.length}`);
console.log(`  🔴 Needs curation (older-gen multi-gen): ${needsCuration} (${Math.round(needsCuration / Object.keys(data).length * 100)}%)`);
console.log(`  ⚪ Insufficient data: ${insufficient} (${Math.round(insufficient / Object.keys(data).length * 100)}%)`);
console.log();
console.log('🎯 KEY INSIGHT:');
console.log(`   Coverage jumped from 225 → ${curated + verified} vehicles (+${curated + verified - 225})`);
console.log(`   Remaining curation work: ${needsCuration} older-generation vehicles`);
console.log();

// Generate priority list for older-gen vehicles
const olderGenPriority = [];
for (const slug of olderGenSlugs) {
  const vehicle = data[slug];
  if (vehicle && vehicle.curation_status === 'needs_curation') {
    olderGenPriority.push({
      slug,
      make: vehicle.make,
      model: vehicle.model,
      yearRange: `${vehicle.year_start}-${vehicle.year_end || 'current'}`,
      reviewCount: (vehicle.reviews || []).length
    });
  }
}

// Sort by review count (traffic proxy)
olderGenPriority.sort((a, b) => b.reviewCount - a.reviewCount);

console.log('═══════════════════════════════════════════════════════════');
console.log('🎯 BATCH 3 PRIORITY QUEUE (Older-Gen Multi-Gen Only):');
console.log('═══════════════════════════════════════════════════════════');
console.log();
console.log('Top 30 older-generation vehicles (sorted by review count):');
olderGenPriority.slice(0, 30).forEach((v, i) => {
  console.log(`${(i + 1).toString().padStart(2)}. ${v.make} ${v.model} (${v.yearRange}) - ${v.reviewCount} reviews`);
});
console.log(`... and ${olderGenPriority.length - 30} more`);
console.log();

fs.writeFileSync('batch3-priority-queue.json', JSON.stringify(olderGenPriority, null, 2));

console.log('✅ Written batch3-priority-queue.json with ' + olderGenPriority.length + ' vehicles');
console.log();
console.log('═══════════════════════════════════════════════════════════');
console.log('📝 RECOMMENDATION:');
console.log('═══════════════════════════════════════════════════════════');
console.log('Start batch 3 with the top 8-10 older-gen vehicles from the priority queue.');
console.log('These are the TRUE broken cases where current reviews got misapplied.');
console.log(`At 15 min/batch pace, you can knock out ~250 vehicles in ${Math.ceil(needsCuration / 8)} batches.`);
