#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const batch6Path = path.join(__dirname, '../quarantine/batch6-results.json');

const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const batch6 = JSON.parse(fs.readFileSync(batch6Path, 'utf8'));

let committed = 0;
let insufficient = 0;

for (const vehicle of batch6.vehicles) {
  if (vehicle.status === 'success' && data[vehicle.slug]) {
    // Commit successful vehicles
    data[vehicle.slug].reviews = vehicle.reviews;
    data[vehicle.slug].aggregate_score = vehicle.aggregate_score;
    data[vehicle.slug].tomatometer = vehicle.tomatometer;
    data[vehicle.slug].review_count = vehicle.reviews_found;
    data[vehicle.slug].curation_status = 'curated';

    // Remove pending_retry flags
    delete data[vehicle.slug].pending_retry;
    delete data[vehicle.slug].retry_reason;

    console.log(`✅ ${vehicle.slug}`);
    console.log(`   Reviews: ${vehicle.reviews_found} | Score: ${vehicle.aggregate_score}/100 | Tomatometer: ${vehicle.tomatometer}%`);
    committed++;
  } else if (vehicle.status === 'insufficient' && data[vehicle.slug]) {
    // Mark insufficient vehicles
    data[vehicle.slug].curation_status = 'insufficient_data';
    data[vehicle.slug].review_count = vehicle.reviews_found;

    // Store partial reviews if any exist
    if (vehicle.reviews && vehicle.reviews.length > 0) {
      data[vehicle.slug].partial_reviews = vehicle.reviews;
    }

    // Remove pending_retry flags
    delete data[vehicle.slug].pending_retry;
    delete data[vehicle.slug].retry_reason;

    console.log(`⚠️  ${vehicle.slug} - Insufficient data (${vehicle.reviews_found} reviews)`);
    insufficient++;
  }
}

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');

console.log();
console.log(`✅ Committed ${committed}/6 successful vehicles`);
console.log(`⚠️  Marked ${insufficient}/2 as insufficient_data`);
console.log('✅ Updated merged_by_vehicle.json');
