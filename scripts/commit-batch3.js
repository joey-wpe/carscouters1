#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const batch3Path = path.join(__dirname, '../batch3-results.json');

const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const batch3 = JSON.parse(fs.readFileSync(batch3Path, 'utf8'));

let updated = 0;

for (const [slug, batchData] of Object.entries(batch3)) {
  if (data[slug]) {
    // Wipe existing reviews and replace with curated data
    data[slug].reviews = batchData.reviews;
    data[slug].aggregate_score = batchData.aggregate_score;
    data[slug].tomatometer = batchData.tomatometer;
    data[slug].review_count = batchData.review_count;
    data[slug].curation_status = 'curated';

    console.log(`✅ ${slug}`);
    console.log(`   Reviews: ${batchData.review_count} | Score: ${batchData.aggregate_score}/100 | Tomatometer: ${batchData.tomatometer}%`);
    updated++;
  } else {
    console.log(`⚠️  ${slug} not found in main data file`);
  }
}

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');

console.log();
console.log(`✅ Committed ${updated}/8 vehicles from Batch 3`);
console.log('✅ Updated merged_by_vehicle.json');
