#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// Group vehicles by make + model
const generations = {};
for (const [slug, vehicle] of Object.entries(data)) {
  const key = `${vehicle.make}|${vehicle.model}`;
  if (!generations[key]) {
    generations[key] = [];
  }
  generations[key].push({
    slug,
    yearStart: vehicle.year_start,
    yearEnd: vehicle.year_end || 9999, // undefined = current, treat as highest
    engine: vehicle.engine
  });
}

// Identify current generation for multi-gen models
const currentGenSlugs = [];
const olderGenSlugs = [];

for (const [makeModel, gens] of Object.entries(generations)) {
  // Group by year_start+year_end to find unique generations
  const uniqueGens = new Map();
  gens.forEach(g => {
    const genKey = `${g.yearStart}-${g.yearEnd}`;
    if (!uniqueGens.has(genKey)) {
      uniqueGens.set(genKey, []);
    }
    uniqueGens.get(genKey).push(g);
  });

  // Only process multi-generation models
  if (uniqueGens.size > 1) {
    // Find the generation with the highest year_end
    let maxYearEnd = -1;
    let currentGen = null;

    for (const [genKey, vehicles] of uniqueGens.entries()) {
      const yearEnd = vehicles[0].yearEnd;
      if (yearEnd > maxYearEnd) {
        maxYearEnd = yearEnd;
        currentGen = genKey;
      }
    }

    // Mark all variants of current generation
    uniqueGens.get(currentGen).forEach(g => {
      currentGenSlugs.push(g.slug);
    });

    // Mark all other generations as older
    for (const [genKey, vehicles] of uniqueGens.entries()) {
      if (genKey !== currentGen) {
        vehicles.forEach(g => olderGenSlugs.push(g.slug));
      }
    }
  }
}

console.log('📊 Multi-Generation Analysis:');
console.log(`Current-gen (highest year_end): ${currentGenSlugs.length}`);
console.log(`Older-gen (lower year_end): ${olderGenSlugs.length}`);
console.log();

console.log('Sample current-gen multi-gen vehicles:');
currentGenSlugs.slice(0, 15).forEach(slug => {
  const v = data[slug];
  console.log(`  - ${v.make} ${v.model} (${v.year_start}-${v.year_end || 'current'}) ${v.engine ? '- ' + v.engine : ''}`);
});

// Write to files for next step
fs.writeFileSync('current-gen-multi.json', JSON.stringify(currentGenSlugs, null, 2));
fs.writeFileSync('older-gen-multi.json', JSON.stringify(olderGenSlugs, null, 2));

console.log();
console.log(`✅ Wrote ${currentGenSlugs.length} current-gen slugs to current-gen-multi.json`);
console.log(`✅ Wrote ${olderGenSlugs.length} older-gen slugs to older-gen-multi.json`);
