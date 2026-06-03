#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const covered = [];
const needsCuration = [];
const insufficient = [];

for (const [slug, vehicle] of Object.entries(data)) {
  const entry = {
    slug,
    make: vehicle.make,
    model: vehicle.model,
    yearRange: `${vehicle.year_start}-${vehicle.year_end || 'current'}`,
    reviewCount: (vehicle.reviews || []).length,
    status: vehicle.curation_status
  };

  if (vehicle.curation_status === 'curated' || vehicle.curation_status === 'verified') {
    covered.push(entry);
  } else if (vehicle.curation_status === 'needs_curation') {
    needsCuration.push(entry);
  } else if (vehicle.curation_status === 'insufficient_data') {
    insufficient.push(entry);
  }
}

// Sort needs_curation by review count (more reviews = likely more popular = higher priority)
needsCuration.sort((a, b) => b.reviewCount - a.reviewCount);

console.log('═══════════════════════════════════════════════════════════');
console.log('📊 CURATION AUDIT REPORT');
console.log('═══════════════════════════════════════════════════════════');
console.log();
console.log('📈 COVERAGE BASELINE:');
console.log(`  Total vehicles in database: ${Object.keys(data).length}`);
console.log(`  ✅ Covered (no further work needed): ${covered.length} (${Math.round(covered.length / Object.keys(data).length * 100)}%)`);
console.log(`     - Hand-curated (v2 closed-source): ${covered.filter(v => v.status === 'curated').length}`);
console.log(`     - Verified (single-gen spot-check): ${covered.filter(v => v.status === 'verified').length}`);
console.log(`  🔴 Needs curation (multi-gen): ${needsCuration.length} (${Math.round(needsCuration.length / Object.keys(data).length * 100)}%)`);
console.log(`  ⚪ Insufficient data (<3 reviews): ${insufficient.length} (${Math.round(insufficient.length / Object.keys(data).length * 100)}%)`);
console.log();
console.log('═══════════════════════════════════════════════════════════');
console.log('✅ COVERED VEHICLES (No further curation needed)');
console.log('═══════════════════════════════════════════════════════════');
console.log();
console.log('Sample covered vehicles:');
covered.slice(0, 15).forEach((v, i) => {
  console.log(`${(i + 1).toString().padStart(2)}. ${v.make} ${v.model} (${v.yearRange}) - ${v.reviewCount} reviews [${v.status}]`);
});
console.log(`... and ${covered.length - 15} more`);
console.log();

console.log('═══════════════════════════════════════════════════════════');
console.log('🔴 PRIORITY QUEUE: Vehicles Needing Curation');
console.log('═══════════════════════════════════════════════════════════');
console.log();
console.log('Top 30 vehicles by review count (popularity proxy):');
needsCuration.slice(0, 30).forEach((v, i) => {
  console.log(`${(i + 1).toString().padStart(2)}. ${v.make} ${v.model} (${v.yearRange}) - ${v.reviewCount} reviews`);
});
console.log(`... and ${needsCuration.length - 30} more`);
console.log();

console.log('═══════════════════════════════════════════════════════════');
console.log('⚪ INSUFFICIENT DATA (Show "Critics Score: Coming Soon")');
console.log('═══════════════════════════════════════════════════════════');
console.log();
insufficient.forEach((v, i) => {
  console.log(`${(i + 1).toString().padStart(2)}. ${v.make} ${v.model} (${v.yearRange}) - ${v.reviewCount} reviews`);
});
console.log();

console.log('═══════════════════════════════════════════════════════════');
console.log('📝 NEXT STEPS:');
console.log('═══════════════════════════════════════════════════════════');
console.log('1. Covered vehicles require NO further work');
console.log(`2. Start batch curation with top ${Math.min(30, needsCuration.length)} priority vehicles`);
console.log('3. Vehicles with insufficient data will show "Coming Soon" on site');
console.log('4. Focus curation effort on multi-generation vehicles (most ambiguity)');
console.log();

// Write full lists to files
fs.writeFileSync('audit-covered.json', JSON.stringify(covered, null, 2));
fs.writeFileSync('audit-needs-curation.json', JSON.stringify(needsCuration, null, 2));
fs.writeFileSync('audit-insufficient.json', JSON.stringify(insufficient, null, 2));

console.log('✅ Full lists written to:');
console.log('   - audit-covered.json (225 vehicles)');
console.log('   - audit-needs-curation.json (413 vehicles)');
console.log('   - audit-insufficient.json (8 vehicles)');
