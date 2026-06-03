#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const batch9Vehicles = [
  'audi-rs4-b5',
  'audi-rs6-c6',
  'audi-rs6-c7',
  'audi-rs6-c8',
  'bmw-4series-g22',
  'bmw-m4-g82',
  'bmw-330i-g20',
  'bmw-330e-g20',
  'buick-envision-2ndgen',
  'cadillac-escalade-5thgen-6.2l-v8'
];

let marked = 0;

for (const slug of batch9Vehicles) {
  if (data[slug]) {
    data[slug].curation_status = 'insufficient_data';
    data[slug].review_count = 0;

    console.log(`⚠️  ${slug} - Marked as insufficient_data`);
    marked++;
  }
}

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');

console.log();
console.log(`⚠️  Marked ${marked}/10 Batch 9 vehicles as insufficient_data`);
console.log('✅ Updated merged_by_vehicle.json');
