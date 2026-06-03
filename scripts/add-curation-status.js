#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const singleGenSlugs = JSON.parse(fs.readFileSync('single-gen-vehicles.json', 'utf8'));
const verified = JSON.parse(fs.readFileSync('verified-single-gen.json', 'utf8'));
const verifiedSlugs = new Set(verified.map(v => v.slug));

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

// 18 approved sources for validation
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

let curated = 0;
let verifiedCount = 0;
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
    verifiedCount++;
  } else if (approvedReviews.length < 3) {
    vehicle.curation_status = 'insufficient_data';
    insufficient++;
  } else {
    vehicle.curation_status = 'needs_curation';
    needsCuration++;
  }
}

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));

console.log('📊 Curation Status Summary:');
console.log(`Total vehicles: ${Object.keys(data).length}`);
console.log(`✅ Curated (hand-curated v2): ${curated}`);
console.log(`✅ Verified (single-gen, spot-checked): ${verifiedCount}`);
console.log(`🔴 Needs curation (multi-gen or failed): ${needsCuration}`);
console.log(`⚪ Insufficient data (<3 approved reviews): ${insufficient}`);
console.log();
console.log(`🎯 Total Coverage (curated + verified): ${curated + verifiedCount} / ${Object.keys(data).length} (${Math.round((curated + verifiedCount) / Object.keys(data).length * 100)}%)`);
console.log();
console.log('✅ Updated merged_by_vehicle.json with curation_status field');
