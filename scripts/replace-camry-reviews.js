#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');

// Read existing data
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// New verified Camry reviews
const newCamryReviews = [
  {
    source_name: "Consumer Reports",
    source_domain: "consumerreports.org",
    source_tier: 1,
    source_url: "https://www.consumerreports.org/cars/toyota/camry/2018/overview/",
    verdict: "Recommended",
    score: 80,
    excerpt: "The 2018 Toyota Camry offers excellent reliability, a comfortable ride, and impressive fuel efficiency with the hybrid powertrain. While the infotainment system feels dated and the styling remains conservative, the Camry's proven dependability makes it a top choice for practical buyers.",
    pros: [
      "Excellent reliability and build quality",
      "Comfortable ride with well-tuned suspension",
      "Efficient hybrid option with strong fuel economy"
    ],
    cons: [
      "Dated infotainment system",
      "Conservative styling may feel uninspiring",
      "Interior materials not as upscale as some rivals"
    ],
    sentiment: 0.6,
    review_year: 2018
  },
  {
    source_name: "The Drive",
    source_domain: "thedrive.com",
    source_tier: 2,
    source_url: "https://www.thedrive.com/new-cars/25303/2018-toyota-camry-review-the-sensible-sedan-gets-sexy",
    verdict: "Recommended",
    score: 80,
    excerpt: "The 2018 Toyota Camry breaks from tradition with refreshed styling and a more engaging driving experience. The V6 delivers strong performance with sub-6-second 0-60 times, while the redesigned interior offers good value. Some interior materials feel cheap, and the CVT transmission could be smoother.",
    pros: [
      "Refreshed, more aggressive styling breaks from conservative past",
      "Strong V6 performance with 301 horsepower",
      "Good overall value for the class"
    ],
    cons: [
      "CVT transmission feel lacks refinement",
      "Some cheap-feeling interior materials",
      "Throttle response can lag at times"
    ],
    sentiment: 0.5,
    review_year: 2018
  },
  {
    source_name: "What Car?",
    source_domain: "whatcar.com",
    source_tier: 2,
    source_url: "https://www.whatcar.com/toyota/camry/saloon/review/",
    verdict: "Mixed",
    score: 60,
    excerpt: "The Toyota Camry returns to the UK market as a hybrid-only option with impressive fuel economy and refinement. However, the ride quality doesn't match German rivals, and rear seat space feels cramped compared to competitors like the Skoda Superb. A decent choice for company car buyers seeking low tax rates.",
    pros: [
      "Excellent fuel economy from hybrid powertrain",
      "Quiet and refined on the motorway",
      "Low company car tax rates make it attractive for fleet buyers"
    ],
    cons: [
      "Ride quality not as plush as German rivals",
      "Rear seat space more cramped than class leaders",
      "UK-spec hybrid-only limits powertrain choice"
    ],
    sentiment: 0.2,
    review_year: 2019
  },
  {
    source_name: "Auto Express",
    source_domain: "autoexpress.co.uk",
    source_tier: 2,
    source_url: "https://www.autoexpress.co.uk/toyota/camry/104032/new-toyota-camry-2019-review",
    verdict: "Recommended",
    score: 70,
    excerpt: "The 2019 Toyota Camry delivers on its core strengths: excellent fuel economy (51 mpg real-world), low company car tax, and solid build quality. The biggest letdown is the outdated infotainment system lacking Apple CarPlay and Android Auto. While not the most engaging to drive, it's comfortable, spacious, and frugal.",
    pros: [
      "Excellent real-world fuel economy of 51 mpg",
      "Low 23% company car tax rate",
      "Build quality matches class leaders",
      "Spacious and comfortable for all five seats"
    ],
    cons: [
      "Outdated seven-inch infotainment screen lacks CarPlay/Android Auto",
      "Smaller boot than rivals (524 liters)",
      "Not as fun to drive as Insignia or Passat"
    ],
    sentiment: 0.4,
    review_year: 2019
  },
  {
    source_name: "Autocar",
    source_domain: "autocar.co.uk",
    source_tier: 2,
    source_url: "https://www.autocar.co.uk/car-review/toyota/camry/first-drives/toyota-camry-2018-first-drive",
    verdict: "Recommended",
    score: 80,
    excerpt: "The Toyota Camry returns to the UK after a 14-year absence with an all-new design and ULEZ-friendly hybrid powertrain. With 215 bhp from the 2.5-liter hybrid system, it offers a compelling blend of efficiency and performance. While the long UK absence means limited brand recognition, the new generation proves Toyota's global best-seller still has merit.",
    pros: [
      "ULEZ-friendly hybrid powertrain meets emission standards",
      "All-new design for latest generation",
      "Global best-seller pedigree and proven reliability"
    ],
    cons: [
      "14-year absence from UK market means limited brand recognition",
      "Hybrid-only powertrain may not appeal to all buyers",
      "UK pricing estimated at £30,000 puts it against premium competition"
    ],
    sentiment: 0.5,
    review_year: 2019
  },
  {
    source_name: "Jalopnik",
    source_domain: "jalopnik.com",
    source_tier: 2,
    source_url: "https://www.jalopnik.com/2018-toyota-camry-heres-why-its-still-the-sedan-king-1826940096/",
    verdict: "Recommended",
    score: 80,
    excerpt: "After a 1,700-mile road trip from Michigan to North Carolina, the 2018 Toyota Camry proves why it's still the sedan king: it just works. The V6 delivered impressive 32 MPG on the highway while swallowing cargo like a giant tire and radiator with ease. Despite some cheap-feeling door panels and throttle lag, its multi-talented competence shines through.",
    pros: [
      "Excellent real-world fuel economy: 32 MPG highway with V6",
      "Quick acceleration with 301 HP V6 (sub-6-second 0-60)",
      "Versatile cargo space swallows large items with seats folded"
    ],
    cons: [
      "Throttle response lag when accelerating hard",
      "Front doors sound cheap and tinny when slammed",
      "Navigation often disagreed with Google Maps, low-res backup camera"
    ],
    sentiment: 0.5,
    review_year: 2018
  }
];

// Calculate aggregate score
const totalScore = newCamryReviews.reduce((sum, r) => sum + r.score, 0);
const avgScore = Math.round((totalScore / newCamryReviews.length) * 10) / 10;

// Count recommended reviews
const recommendedCount = newCamryReviews.filter(r => r.verdict === "Recommended").length;
const tomatometer = Math.round((recommendedCount / newCamryReviews.length) * 100 * 10) / 10;

// Average sentiment
const avgSentiment = Math.round((newCamryReviews.reduce((sum, r) => sum + r.sentiment, 0) / newCamryReviews.length) * 100) / 100;

// Replace Camry entry
if (data['toyota-camry-2018']) {
  data['toyota-camry-2018'].reviews = newCamryReviews;
  data['toyota-camry-2018'].aggregate_score = avgScore;
  data['toyota-camry-2018'].tomatometer = tomatometer;
  data['toyota-camry-2018'].avg_sentiment = avgSentiment;
  data['toyota-camry-2018'].review_count = newCamryReviews.length;

  console.log('✅ Toyota Camry 2018-2022 reviews replaced');
  console.log(`   Reviews: ${newCamryReviews.length}`);
  console.log(`   Aggregate Score: ${avgScore}/100`);
  console.log(`   Tomatometer: ${tomatometer}% (${recommendedCount}/${newCamryReviews.length} recommended)`);
  console.log(`   Average Sentiment: ${avgSentiment}`);
  console.log('');
  console.log('Review sources:');
  newCamryReviews.forEach((r, i) => {
    console.log(`   ${i + 1}. ${r.source_name} (${r.review_year}) - ${r.score}/100 - ${r.verdict}`);
  });
} else {
  console.log('❌ toyota-camry-2018 not found in data');
  process.exit(1);
}

// Write back to file
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
console.log('');
console.log('✅ Data written to merged_by_vehicle.json');
