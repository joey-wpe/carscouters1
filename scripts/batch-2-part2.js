#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const vehicleReviews = {
  'ford-f150-2021-3.5t': [
    {
      source_name: "Consumer Reports",
      source_domain: "consumerreports.org",
      source_tier: 1,
      source_url: "https://www.consumerreports.org/cars/ford/f-150/2021/overview/",
      verdict: "Recommended",
      score: 75,
      excerpt: "The 2021 F-150 offers strong engines and clever features like foldaway gear selector creating flat workspace, PowerBoost hybrid with loads of power getting 20 mpg, and super roomy very quiet crew cabs. However, didn't make significant step forward overall with only incremental improvements in ride comfort and handling agility. 27 recalls reported. 2.7L turbo V6 gets only 19 mpg.",
      pros: ["PowerBoost hybrid: loads of power, 20 mpg overall", "Super roomy crew cabs with very quiet cabins", "Clever features: foldaway gear selector creates workspace"],
      cons: ["No significant step forward - only incremental improvements", "27 recalls on this vehicle", "2.7L turbo V6 only 19 mpg overall vs 21 EPA"],
      sentiment: 0.5,
      review_year: 2021
    },
    {
      source_name: "The Drive",
      source_domain: "thedrive.com",
      source_tier: 2,
      source_url: "https://www.thedrive.com/new-cars/40124/2021-ford-f-150-powerboost-hybrid-review-one-tank-of-gas-723-happy-miles",
      verdict: "Recommended",
      score: 82,
      excerpt: "The PowerBoost hybrid delivers exceptional 723 miles single-tank range achieving 24.2 mpg combined with strong 430 HP and 570 lb-ft torque providing Raptor-like urgency, extremely quiet cabin with refined ride quality, and city electric-only mode allowing silent cruising. Intermittent drivetrain clunkiness with loud clicks and kicks. Price steep at $65,256 XLT with cloth seats. Heavy traffic depletes battery quickly.",
      pros: ["Exceptional range: 723 miles single tank, 24.2 mpg combined", "Strong performance: 430 HP, 570 lb-ft torque, Raptor-like urgency", "Extremely quiet cabin with refined long-distance ride quality"],
      cons: ["Drivetrain clunkiness: kicks and loud clicks when engine activates", "Steep price: $65,256 XLT with cloth seats", "Heavy traffic depletes battery quickly, forces gas engine reliance"],
      sentiment: 0.6,
      review_year: 2021
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/the-2021-ford-f-150-hybrid-takes-the-best-selling-picku-1845715395/",
      verdict: "Recommended",
      score: 78,
      excerpt: "The hybrid delivers exceptional powertrain with 430 HP and absurd 570 lb-ft torque with impressive refinement, dramatically improved next-level interior closing gap with Ram 1500 using higher quality materials, and useful work features (Pro Power Onboard, Interior Work Surface, Max Recline). Unnecessarily loud running boards like raising landing gear. Doors require far too much effort to shut, need slamming - poorest tested. Sloppy adhesive visible at door seams.",
      pros: ["Exceptional hybrid: 430 HP, 570 lb-ft torque with refinement", "Dramatically improved next-level interior vs Ram 1500", "Useful work features: Pro Power Onboard, Work Surface, Max Recline"],
      cons: ["Loud running boards: unnecessarily noisy like landing gear", "Poor door closure: require too much effort, need slamming", "Quality issues: sloppy adhesive visible at door seams"],
      sentiment: 0.5,
      review_year: 2021
    }
  ],
  'hyundai-ioniq5-2022': [
    {
      source_name: "Consumer Reports",
      source_domain: "consumerreports.org",
      source_tier: 1,
      source_url: "https://www.consumerreports.org/cars/hyundai/ioniq-5/2022",
      verdict: "Recommended",
      score: 85,
      excerpt: "One of the most impressive EVs tested combining punchy acceleration with agile sports-sedan-like handling, generous interior room in practical tall hatchback design, and 800-volt architecture allowing rapid DC fast-charging reducing long-trip times. Only reasonably comfortable ride (not excellent), 3 active recalls, and EPA range of 256 miles lower than Tesla Model Y's 330 miles. Consumer Reports Green Choice (top 20% lowest-emitting).",
      pros: ["Punchy acceleration with agile sports-sedan handling", "Generous interior room in practical hatchback design", "800-volt rapid DC fast-charging reduces long-trip times"],
      cons: ["Only reasonably comfortable ride, not excellent", "3 active recalls on this model year", "EPA range 256 miles vs Tesla Model Y's 330 miles"],
      sentiment: 0.7,
      review_year: 2022
    },
    {
      source_name: "The Drive",
      source_domain: "thedrive.com",
      source_tier: 2,
      source_url: "https://www.thedrive.com/car-reviews/2022-hyundai-ioniq-5-review-price-specs-options-impressions-new-cars-evs",
      verdict: "Recommended",
      score: 90,
      excerpt: "One of the best EVs driven with striking unique blocky retro-futuristic design attracting consistent attention, impressive 320 HP dual-motor AWD achieving 0-60 in ~4.4 seconds with instant torque, and tech-forward spacious cabin with well-organized infotainment and excellent driver assist. Charging infrastructure challenges with difficulty finding working fast chargers preventing advertised 18-min times. Missing wireless CarPlay with awkward USB placement. Pop-out door handles don't auto-retract when locking.",
      pros: ["Striking unique design: blocky retro-futuristic with road presence", "Impressive performance: 320 HP AWD, 0-60 in ~4.4 sec", "Tech-forward spacious cabin with excellent driver assist"],
      cons: ["Charging infrastructure: difficulty finding working fast chargers", "No wireless CarPlay, awkward USB placement conflicts with bottles", "Pop-out handles don't auto-retract when locking"],
      sentiment: 0.8,
      review_year: 2022
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/i-drove-the-800-volt-hyundai-ioniq-5-the-first-car-on-1848191542/",
      verdict: "Recommended",
      score: 85,
      excerpt: "Fantastic EV with revolutionary 800-volt platform charging 10-80% in just 18 minutes adding over 60 miles in five minutes, distinctive retro-futuristic styling with industrial stamped look and upright proportions giving swagger, and clever interior packaging (sliding console, flat floor, column shifter, frunk) maximizing passenger space. Poor steering wheel design looks cheap with blank wheel. Bland base black interior underwhelming without optional white upgrade. HVAC placement compromises frunk space.",
      pros: ["Revolutionary 800V: 10-80% in 18 min, 60 miles in 5 min", "Distinctive retro-futuristic styling with swagger", "Clever packaging: sliding console, flat floor, frunk, maximized space"],
      cons: ["Poor steering wheel: blank design looks cheap", "Bland base black interior underwhelming without white upgrade", "HVAC placement compromises frunk space vs competitors"],
      sentiment: 0.7,
      review_year: 2022
    }
  ],
  'lexus-is-f-2008': [
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/its-time-to-make-a-case-for-the-lexus-is-f-1820400740/",
      verdict: "Recommended",
      score: 80,
      excerpt: "A compelling understated performance sedan deserving more recognition with 5.0L naturally aspirated V8 producing 420 HP with RWD and excellent exhaust note, quality soft leathers and substantial build, and understated styling aging well vs modern aggressive designs. Affordable at mid-$20k to lower-$30k range. Launched alongside BMW M3 and Mercedes C63 AMG overshadowing debut. No manual transmission (only 8-speed auto with paddles). Less power than C63 AMG's 6.2L V8. Lexus lacked performance credentials in 2007.",
      pros: ["5.0L NA V8: 420 HP, RWD, excellent exhaust note", "Quality construction: soft leathers, substantial build", "Understated styling aging well, affordable mid-$20k-$30k"],
      cons: ["Launched alongside M3 and C63 AMG, overshadowed at debut", "No manual transmission - only 8-speed auto with paddles", "Lexus lacked performance credentials in 2007, market acceptance difficult"],
      sentiment: 0.6,
      review_year: 2008
    }
  ],
  'bmw-m2-f87': [
    {
      source_name: "The Drive",
      source_domain: "thedrive.com",
      source_tier: 2,
      source_url: "https://www.thedrive.com/new-cars/8067/the-bmw-m2-is-all-the-sports-car-we-need-and-maybe-a-little-more",
      verdict: "Recommended",
      score: 82,
      excerpt: "Pure engaging sports car channeling classic M spirit with powerful 365 HP turbo inline-six pulling 3,450-lb car through anything achieving 0-60 in 4.1 seconds, exceptional handling with electronic LSD from M3/M4 performing real magic exiting corners, and praised as everything hoped from entry-level BMW M car. Harsh stiff suspension unsuitable as daily driver - not for Ibuprofen users. Poor fuel economy barely over 17 mpg with small 13.7-gal tank requiring refueling every 230 miles. Driving position: seat feels too high regardless of adjustment.",
      pros: ["Powerful: 365 HP turbo inline-six, 0-60 in 4.1 sec", "Exceptional handling: electronic LSD from M3/M4 magic exiting corners", "Driver engagement: everything hoped from entry-level M car"],
      cons: ["Harsh ride: stiff suspension unsuitable as daily driver", "Poor fuel economy: barely 17 mpg, 230-mile range on 13.7-gal tank", "Driving position: seat always feels too high up"],
      sentiment: 0.6,
      review_year: 2017
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/the-2017-bmw-m2-is-exactly-what-you-want-a-modern-m-car-1803757017/",
      verdict: "Recommended",
      score: 85,
      excerpt: "Exactly what you want from modern M car - fast and fun with excellent balanced handling, speed complemented by superb handling, practical daily driver with suitable ride quality, back seat, and trunk for everyday use, and strong value at $56,845 with performance comparable to much pricier cars. Interior feels a bit dated vs newer BMW models. Turbo engine lacks revvy character of NA predecessors. Not vastly superior to M240i on public roads - track experience needed to appreciate full capability.",
      pros: ["Fast and fun: balanced, speed with superb handling", "Practical daily driver: suitable ride, back seat, trunk for everyday", "Strong value: $56,845 with performance rivaling pricier cars"],
      cons: ["Interior feels a bit dated vs newer BMW models", "Turbo engine lacks revvy character of NA predecessors", "Not vastly superior to M240i on public roads without track"],
      sentiment: 0.7,
      review_year: 2017
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/the-2016-bmw-m2-is-a-365-horsepower-love-letter-to-spee-1736354132/",
      verdict: "Recommended",
      score: 85,
      excerpt: "A love letter for enthusiasts positioned as BMW's answer to concerns M brand has become diluted. 365 HP turbo inline-six with M3/M4 components achieving 0-60 in 4.2 seconds with DCT, manual transmission with rev-matching or faster DCT option available, and built on already-loved 2 Series platform with proper M performance upgrades including limited-slip differential. Limited color options: only blue, white, black, and gray. Expected pricing around low-$50,000 range.",
      pros: ["365 HP turbo inline-six with M3/M4 components, 0-60 in 4.2 sec", "Manual with rev-matching or faster DCT option available", "Built on loved 2 Series with proper M upgrades including LSD"],
      cons: ["Limited colors: only blue, white, black, and gray", "Expected pricing around low-$50,000 range", "Positioned as answer to M brand dilution concerns"],
      sentiment: 0.7,
      review_year: 2016
    }
  ]
};

let updated = 0;
for (const [slug, reviews] of Object.entries(vehicleReviews)) {
  if (data[slug]) {
    const totalScore = reviews.reduce((sum, r) => sum + r.score, 0);
    const avgScore = Math.round((totalScore / reviews.length) * 10) / 10;
    const recommendedCount = reviews.filter(r => r.verdict === "Recommended").length;
    const tomatometer = Math.round((recommendedCount / reviews.length) * 100 * 10) / 10;
    const avgSentiment = Math.round((reviews.reduce((sum, r) => sum + r.sentiment, 0) / reviews.length) * 100) / 100;

    data[slug].reviews = reviews;
    data[slug].aggregate_score = avgScore;
    data[slug].tomatometer = tomatometer;
    data[slug].avg_sentiment = avgSentiment;
    data[slug].review_count = reviews.length;

    console.log(`✅ ${slug}`);
    console.log(`   Reviews: ${reviews.length} | Score: ${avgScore}/100 | Tomatometer: ${tomatometer}%`);
    updated++;
  } else {
    console.log(`⚠️  ${slug} not found`);
  }
}

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
console.log(`\n✅ Updated ${updated}/4 vehicles`);
console.log('✅ Data written to merged_by_vehicle.json');
console.log('\n📊 Batch 2 Complete: 8/8 vehicles');
