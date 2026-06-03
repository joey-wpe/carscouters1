#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// Vehicles from Batches 4-5 that failed due to 403 blocking
const failedVehicles = [
  // Batch 4
  'kia-sportage-2017',
  'kia-sportage-2023-2.5l-i4',
  'kia-sportage-2023-hybrid',
  'land-rover-range-rover-l460-4.4l-v8',
  'land-rover-range-rover-sport-l461-3.0l-i6',
  'land-rover-range-rover-sport-l461-4.4l-v8',
  'bmw-m3-e92',
  'bmw-m3-f80',
  // Batch 5
  'bmw-m3-g80',
  'bmw-2series-g42',
  'bmw-m2-g87',
  'ford-mustang-s197-4.6l',
  'kia-sorento-2021-hybrid',
  'audi-s6-c6',
  'audi-s6-c7',
  'audi-s6-c8'
];

let reset = 0;

for (const slug of failedVehicles) {
  if (data[slug]) {
    // Reset status to needs_curation with pending_retry flag
    data[slug].curation_status = 'needs_curation';
    data[slug].pending_retry = true;
    data[slug].retry_reason = 'HTTP 403 blocking on approved sources (2026-05-30)';

    console.log(`🔄 ${slug} - Reset to pending_retry`);
    reset++;
  } else {
    console.log(`⚠️  ${slug} not found in data`);
  }
}

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');

console.log();
console.log(`✅ Reset ${reset}/16 vehicles to pending_retry status`);
console.log('✅ Updated merged_by_vehicle.json');
console.log();
console.log('📝 Next Steps:');
console.log('   - Wait 24+ hours before resuming curation');
console.log('   - New pacing: 8 vehicles/batch, 30-60s delays, 5min between batches');
console.log('   - Hard cap: 3 batches/day (24 vehicles/day)');
