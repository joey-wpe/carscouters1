#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// Honda Accord 2018 verified reviews (same for both engine variants)
const accordReviews = [
    {
      source_name: "Consumer Reports",
      source_domain: "consumerreports.org",
      source_tier: 1,
      source_url: "https://www.consumerreports.org/cars/honda/accord/2018/overview",
      verdict: "Recommended",
      score: 85,
      excerpt: "Honda's wholesale overhaul of the Accord features new turbocharged engines, a hybrid option, and comprehensive safety tech in an attractive coupe-like body. The hybrid achieves an impressive 47 mpg overall while the base model delivers 33 mpg. Standard crash-avoidance features and excellent crash test ratings make this a top-rated midsized sedan.",
      pros: [
        "Excellent fuel economy: 33 mpg base, 47 mpg hybrid",
        "Comprehensive standard safety features including AEB and lane keeping",
        "Improved infotainment with physical knobs and responsive handling"
      ],
      cons: [
        "Unintuitive push-button gear selector on 2.0L turbo",
        "CVT transmission on base 1.5L model",
        "5 recalls reported on this vehicle"
      ],
      sentiment: 0.7,
      review_year: 2018
    },
    {
      source_name: "The Drive",
      source_domain: "thedrive.com",
      source_tier: 2,
      source_url: "https://www.thedrive.com/new-cars/14720/2018-honda-accord-first-drive-review-can-this-all-new-family-car-save-the-sedan",
      verdict: "Recommended",
      score: 80,
      excerpt: "The 2018 Accord delivers one hell of a fine family sedan with excellent interior design, strong driving dynamics, and spacious comfort for four adults. The dashboard seamlessly blends analog and digital displays while handling compares favorably to luxury sedans costing far more. Disappointing exterior styling and CVT drone on hills hold it back slightly.",
      pros: [
        "Excellent interior design with responsive infotainment and proper physical controls",
        "Strong driving dynamics with ride/handling balance rivaling luxury sedans",
        "Spacious interior with 16.7 cubic feet of trunk space"
      ],
      cons: [
        "Disappointing exterior styling particularly the front end",
        "CVT transmission produces moaned drone on hills",
        "Engine noise when being worked hard"
      ],
      sentiment: 0.6,
      review_year: 2018
    },
    {
      source_name: "The Drive",
      source_domain: "thedrive.com",
      source_tier: 2,
      source_url: "https://www.thedrive.com/new-cars/37757/2020-honda-accord-touring-2-0t-review-still-better-than-whatever-crossover-you-bought-instead",
      verdict: "Recommended",
      score: 82,
      excerpt: "The 2020 Accord Touring 2.0T is a super solid mid-size family sedan that's extremely well-made, comfortable, and well-appointed. The 252 HP turbocharged engine delivers strong performance while thin A-pillars provide excellent visibility. Though comfort-biased and with inconsistent styling, it remains a decently enjoyable driving machine.",
      pros: [
        "Strong 252 HP turbocharged engine from Civic Type R platform",
        "Excellent visibility with thin A-pillars and split C-pillars",
        "Sophisticated chassis with adaptive dampers in Touring trim"
      ],
      cons: [
        "Inconsistent exterior styling varies depending on viewing angle",
        "Comfort-biased tuning prioritizes smoothness over sportiness",
        "Infotainment system aesthetics look like business software"
      ],
      sentiment: 0.5,
      review_year: 2020
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/the-2018-honda-accord-is-just-a-damn-good-car-1818976184/",
      verdict: "Recommended",
      score: 80,
      excerpt: "The 2018 Accord is just a damn good car that sprinkles happiness into daily travel. Interior quality makes a massive leap with crisp displays and restored volume knob. The six-speed manual with 252 HP 2.0L turbo borrowed from the Civic Type R offers enthusiast appeal. Annoying voice alerts and inconsistent lane-keeping mar an otherwise excellent package.",
      pros: [
        "Massive interior quality improvement over previous generation",
        "Six-speed manual available with 252 HP 2.0L turbo engine",
        "Spacious: extra 2 inches rear legroom, 16.7 cu ft trunk"
      ],
      cons: [
        "Annoying '80s answering machine voice alerts",
        "Lane-keeping system only detected departures 60% of the time",
        "Sport mode suspension/steering only in top Touring trim"
      ],
      sentiment: 0.6,
      review_year: 2018
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/the-2018-honda-accord-makes-normal-feel-so-good-1822438313/",
      verdict: "Recommended",
      score: 80,
      excerpt: "The 2018 Accord makes normal feel genuinely excellent. While it may be a traditional midsize sedan, it does pretty much everything quite well without any glaring weaknesses. The 2.0L turbo delivers seriously surprising grunt with 252 HP, and the car is loaded with technology at $36,675. Notable torque steer and occasional transmission jerkiness are minor complaints.",
      pros: [
        "Seriously surprising performance from 2.0L turbo with 252 HP",
        "Excellent value: loaded with tech at $36,675",
        "Refined interior with intuitive controls and zero learning curve"
      ],
      cons: [
        "Notable torque steer when accelerating hard",
        "10-speed automatic seemed unusually jerky at low speeds",
        "HondaLink infotainment occasionally wouldn't sync with iPhone"
      ],
      sentiment: 0.5,
      review_year: 2018
    }
  ]
];

// Calculate aggregate
const totalScore = accordReviews.reduce((sum, r) => sum + r.score, 0);
const avgScore = Math.round((totalScore / accordReviews.length) * 10) / 10;
const recommendedCount = accordReviews.filter(r => r.verdict === "Recommended").length;
const tomatometer = Math.round((recommendedCount / accordReviews.length) * 100 * 10) / 10;
const avgSentiment = Math.round((accordReviews.reduce((sum, r) => sum + r.sentiment, 0) / accordReviews.length) * 100) / 100;

// Update both engine variants with same reviews (same generation)
const slugs = ['honda-accord-2018-1.5t', 'honda-accord-2018-2.0t'];

slugs.forEach(slug => {
  if (data[slug]) {
    data[slug].reviews = accordReviews;
    data[slug].aggregate_score = avgScore;
    data[slug].tomatometer = tomatometer;
    data[slug].avg_sentiment = avgSentiment;
    data[slug].review_count = accordReviews.length;

    console.log(`✅ ${slug} reviews replaced`);
  } else {
    console.log(`⚠️  ${slug} not found in data`);
  }
});

console.log('');
console.log(`Reviews: ${accordReviews.length}`);
console.log(`Aggregate Score: ${avgScore}/100`);
console.log(`Tomatometer: ${tomatometer}% (${recommendedCount}/${accordReviews.length} recommended)`);
console.log(`Average Sentiment: ${avgSentiment}`);
console.log('');
console.log('Review sources:');
accordReviews.forEach((r, i) => {
  console.log(`   ${i + 1}. ${r.source_name} (${r.review_year}) - ${r.score}/100 - ${r.verdict}`);
});

// Write back
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
console.log('');
console.log('✅ Data written to merged_by_vehicle.json');
