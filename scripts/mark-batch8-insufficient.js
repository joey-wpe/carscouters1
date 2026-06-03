#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const batch8Vehicles = [
  'audi-rs4-b8',
  'audi-rs4-b9',
  'audi-a4-b9',
  'audi-s4-b6',
  'audi-s4-b7',
  'audi-s4-b8',
  'audi-s4-b9',
  'audi-s8-d3',
  'audi-s8-d4',
  'audi-s8-d5'
];

let marked = 0;

for (const slug of batch8Vehicles) {
  if (data[slug]) {
    data[slug].curation_status = 'insufficient_data';
    data[slug].review_count = 0;

    // Remove pending_retry if present
    delete data[slug].pending_retry;
    delete data[slug].retry_reason;

    console.log(`⚠️  ${slug} - Marked as insufficient_data`);
    marked++;
  }
}

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');

console.log();
console.log(`⚠️  Marked ${marked}/10 Batch 8 vehicles as insufficient_data`);
console.log('✅ Updated merged_by_vehicle.json');
