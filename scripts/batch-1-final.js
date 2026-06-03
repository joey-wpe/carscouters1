#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// All vehicle reviews
const vehicleReviews = {
  'nissan-altima-2019': [
    {
      source_name: "Consumer Reports",
      source_domain: "consumerreports.org",
      source_tier: 1,
      source_url: "https://www.consumerreports.org/cars/nissan/altima/2019/overview/",
      verdict: "Recommended",
      score: 70,
      excerpt: "The redesigned Altima is a jack-of-all-trades, master of none, sneaking in as the lowest-scoring CR-recommended midsized sedan. It delivers adequately on practicality with roomy cabin and good fuel economy (31-32 mpg), but offers a bland driving experience that lacks handling agility. Below-average reliability holds it back from competitors.",
      pros: ["Fuel economy of 31-32 mpg overall", "User-friendly controls with Android Auto/Apple CarPlay", "Spacious interior with generous accommodations"],
      cons: ["Bland driving experience lacking handling agility", "Ride isn't adept at absorbing all types of bumps", "Below-average reliability rating"],
      sentiment: 0.3,
      review_year: 2019
    },
    {
      source_name: "The Drive",
      source_domain: "thedrive.com",
      source_tier: 2,
      source_url: "https://www.thedrive.com/new-cars/23896/2019-nissan-altima-first-drive-review-a-major-leap-forward-with-room-for-improvement",
      verdict: "Mixed",
      score: 70,
      excerpt: "The Altima brings segment-defining features like standard AWD on every trim and advanced ProPilot Assist tech, but falls short as an engaging driver's car. Clean BMW-inspired cabin design and comfortable Zero Gravity seats impress, while electronic power steering is far too light and twitchy. Won't satisfy enthusiast drivers seeking punk rock thrills.",
      pros: ["AWD availability on every trim level - a segment first", "ProPilot Assist more advanced than rivals at this price", "Clean cabin design with sensible quality and comfort"],
      cons: ["Far too light and twitchy steering kills driving fun", "Impressive 2.0T turbo cannot be paired with AWD", "Doesn't verge on exciting despite SR sport trim"],
      sentiment: 0.4,
      review_year: 2019
    },
    {
      source_name: "The Drive",
      source_domain: "thedrive.com",
      source_tier: 2,
      source_url: "https://www.thedrive.com/new-cars/26035/2019-nissan-altima-new-dad-review-turbo-pace-and-plenty-of-space-make-for-a-good-family-car",
      verdict: "Recommended",
      score: 75,
      excerpt: "The turbocharged Altima SR makes a strong case for the family sedan with spacious rear doors ideal for child seats, strong 248 HP 2.0T performance, and IIHS Top Safety Pick ratings. While the base model is dependable but unremarkable, the turbo variant offers performance that grows more appealing over time. Spouse verdict: very convenient, but uninspiring.",
      pros: ["Huge rear doors perfect for child safety seats", "Strong 2.0T: 248 HP and 280 lb-ft torque", "IIHS Top Safety Pick with standard safety features"],
      cons: ["No hatchback option despite versatility", "Lackluster base engine requires more rpm for power", "AWD only with weaker engine - tough choice for Snow Belt buyers"],
      sentiment: 0.5,
      review_year: 2019
    }
  ],
  'hyundai-sonata-2020-2.5l-i4': [
    {
      source_name: "Consumer Reports",
      source_domain: "consumerreports.org",
      source_tier: 1,
      source_url: "https://www.consumerreports.org/cars/hyundai/sonata/2020/overview/",
      verdict: "Recommended",
      score: 75,
      excerpt: "The redesigned Sonata stands out with sleek styling and achieves 31 mpg with the standard 2.5-liter engine, but trails category leaders like Honda Accord, Subaru Legacy, and Toyota Camry in road-test results. Responsive handling comes at the cost of a rather stiff ride, and the low stance compromises rear access. Standard advanced safety features and strong crash test ratings add value.",
      pros: ["Fuel economy: 31 mpg overall", "Standard safety features including AEB with pedestrian detection", "IIHS Good ratings and 5-star NHTSA crash rating"],
      cons: ["Responsive handling but rather stiff ride", "Low stance compromises rear seat access", "Counterintuitive push-button gear selector"],
      sentiment: 0.5,
      review_year: 2020
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/the-2020-hyundai-sonata-is-an-everyday-sedan-without-th-1840310856/",
      verdict: "Recommended",
      score: 70,
      excerpt: "The Sonata succeeds with bold, unexpected styling in a market of average-looking cars, starting at $23,400 with comprehensive safety features. Interior doesn't quite match the striking exterior with too much cheap plastic material, and the driving experience is uninspiring with a groaning gas pedal. Excellent non-invasive safety tech and quality 12-speaker sound system on Limited trim.",
      pros: ["Bold, distinctive styling stands out in segment", "Strong value at $23,400 with standard safety features", "Excellent technology including effective lane-keeping"],
      cons: ["Too much cheap plastic-like interior material", "Uninspiring driving experience with groaning gas pedal", "Front passenger feels disengaged in barren cabin"],
      sentiment: 0.4,
      review_year: 2020
    }
  ],
  'subaru-legacy-2020': [
    {
      source_name: "Consumer Reports",
      source_domain: "consumerreports.org",
      source_tier: 1,
      source_url: "https://www.consumerreports.org/cars/subaru/legacy/2020/overview/",
      verdict: "Recommended",
      score: 80,
      excerpt: "Subaru loyalists will be pleased that the redesigned 2020 Legacy ranks among top midsized sedans with standard AWD, superbly smooth ride quality outshining some luxury cars, and easy-to-live-with comfort. The well-tuned CVT mimics conventional automatics achieving 30 mpg combined. Standard engine makes unpleasant roar when pushed, and large infotainment screen requires wading through menus.",
      pros: ["Standard AWD unique in class", "Superbly smooth ride outshines some luxury cars", "Well-tuned CVT achieves 30 mpg combined"],
      cons: ["Standard engine makes unpleasant roar when pushed", "Large infotainment screen requires menu navigation", "Blind spot warning optional on base 2020 model"],
      sentiment: 0.6,
      review_year: 2020
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/the-2020-subaru-legacy-mostly-nails-it-as-long-as-you-g-1837429248/",
      verdict: "Recommended",
      score: 78,
      excerpt: "The Legacy is an excellent jack-of-all-trades sedan with improved rear-seat space and comfortable seats. However, strongly recommend the turbocharged XT with 260 HP and 277 lb-ft torque - the perfect amount of power. Excellent standard EyeSight safety tech across all trims. No manual transmission is a dealbreaker for some, and the 11.6-inch touchscreen requires eyes off road.",
      pros: ["Turbo XT: 260 HP, 277 lb-ft torque, surprisingly capable", "Excellent seats with proper bolstering, premium Nappa leather on XT", "Standard EyeSight adaptive cruise with lane-centering"],
      cons: ["No manual transmission option available", "11.6-inch tablet screen requires eyes off road", "Base naturally aspirated Sport lacks excitement, soft suspension"],
      sentiment: 0.5,
      review_year: 2020
    }
  ],
  'mazda-mazda3-2019': [
    {
      source_name: "Consumer Reports",
      source_domain: "consumerreports.org",
      source_tier: 1,
      source_url: "https://www.consumerreports.org/cars/mazda/3/2019/overview/",
      verdict: "Mixed",
      score: 72,
      excerpt: "The redesigned Mazda 3 offers an improved, elegant, quiet interior and refined ride, but these improvements cost fuel efficiency and a less exciting driving experience. Achieves 30 mpg combined (down from previous gen) with a firm but well-absorbing ride. Available AWD and advanced safety features add value, though rear seat is somewhat cramped. Infotainment uses rotary knob only, no touchscreen.",
      pros: ["Refined, quiet interior with quality materials", "Improved ride comfort - firm but absorbs impacts well", "Available all-wheel drive and advanced safety features"],
      cons: ["Reduced fuel economy: 30 mpg vs previous generation", "Less sporty handling than predecessor", "Rear seat somewhat cramped for the class"],
      sentiment: 0.3,
      review_year: 2019
    },
    {
      source_name: "The Drive",
      source_domain: "thedrive.com",
      source_tier: 2,
      source_url: "https://www.thedrive.com/new-cars/28277/2019-mazda3-sedan-review-stealing-bmws-lunch-in-a-30000-compact-car",
      verdict: "Mixed",
      score: 70,
      excerpt: "Owning a Mazda3 would increase daily smiles with sharp handling that hugs the road like more expensive cars and the quietest cabin under $30,000. Strong value fully loaded at $30,135 with AWD and safety tech. Seven-hour highway stints end in misery from stiff ride jolts, awkward ergonomics with narrow doors and poorly positioned cupholders, and parking brake auto-deactivation working less than 50% of the time.",
      pros: ["Sharp handling with confidence and refinement of expensive cars", "Quietest cabin for $30,000 - period", "Strong value: $30,135 loaded with AWD, safety tech, 186 HP"],
      cons: ["Stiff ride causes lower back misery on long highway drives", "Awkward ergonomics: narrow doors, poor cupholders under center stack", "Parking brake auto-deactivation worked less than half the time"],
      sentiment: 0.4,
      review_year: 2019
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/the-2019-mazda-3-is-smoother-quieter-and-still-fantast-1832068014/",
      verdict: "Recommended",
      score: 78,
      excerpt: "The 2019 Mazda 3 successfully balances fun driving character with premium experience - smoother, quieter with vastly improved interior materials featuring soft leatherette and intuitive controls. Noticeably quieter cabin with reduced road/wind noise and stable, satisfying cornering with heavy responsive steering. Switch to torsion beam rear suspension controversial, manual only on premium FWD hatchback, price jumped 16% to $21,000.",
      pros: ["Superior material quality: soft leatherette, intuitive controls", "Refined ride: quieter cabin, smoother over bumps", "Engaging dynamics: heavy steering, flat stable cornering"],
      cons: ["Controversial torsion beam rear suspension (budget car setup)", "Manual transmission only on premium-trim FWD hatchback", "Price increase: $18,095 to $21,000 - nearly 16% jump"],
      sentiment: 0.6,
      review_year: 2019
    }
  ],
  'honda-civic-2022-1.5t': [
    {
      source_name: "Consumer Reports",
      source_domain: "consumerreports.org",
      source_tier: 1,
      source_url: "https://www.consumerreports.org/cars/honda/civic/2022/overview",
      verdict: "Recommended",
      score: 78,
      excerpt: "The redesigned 11th-generation Civic shines in handling, braking, and fuel economy achieving 33 mpg combined, but has a noisy cabin and uncomfortable ride. Superior handling and responsive braking make it one of the sportiest compacts, with very intuitive infotainment. Tested Sport trim lacked heated seats, wireless charging, and blind spot warning found in rivals. Good reliability and owner satisfaction.",
      pros: ["Excellent fuel efficiency: 33 mpg combined", "Superior handling and braking - nimble and secure", "Easy-to-use infotainment - very intuitive"],
      cons: ["Noisy cabin with elevated road noise on trips", "Uncomfortable ride quality, particularly Sport trim", "Missing features vs rivals: no heated seats, wireless charging, blind spot warning"],
      sentiment: 0.5,
      review_year: 2022
    },
    {
      source_name: "The Drive",
      source_domain: "thedrive.com",
      source_tier: 2,
      source_url: "https://www.thedrive.com/new-cars/41063/2022-honda-civic-review-the-king-of-compacts-reaffirms-its-reign",
      verdict: "Recommended",
      score: 85,
      excerpt: "The 2022 Civic reaffirms its reign as benchmark compact sedan with exceptional handling diving through corners with neutral predictability, stellar outward visibility from lowered cowl and thin A-pillars, and high-quality interior feeling like a steal at $22,695. No manual option on standard models (reserved for hatchback/Si/Type R), mediocre Goodyear all-seasons limit chassis potential, and simplified styling polarizing.",
      pros: ["Outstanding handling: neutral predictability through corners", "Stellar visibility: lowered cowl, thin A-pillars, door mirrors", "High-quality interior: steal at $22,695 starting price"],
      cons: ["CVT transmission only - no manual on standard models", "Mediocre Goodyear tires limit chassis potential", "Simplified styling polarizing vs previous generation"],
      sentiment: 0.7,
      review_year: 2022
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/the-2022-honda-civic-hatchback-is-a-daily-youll-look-fo-1847881587/",
      verdict: "Recommended",
      score: 80,
      excerpt: "The Civic Hatchback is a daily driver fun enough to look forward to after work, with fantastic uncluttered interior and quality materials. Manual shifter slides into gears with deeply satisfying click, light clutch ideal for city. Practical 24.5 cubic feet cargo vs sedan's 14.8, enough room for sleeping/changing. Must pay $29,400 for Sport Touring to get turbo + manual, loads of rev hang, manual locks into white/gray/black colors only.",
      pros: ["Fantastic uncluttered interior with quality materials", "Engaging manual: satisfying shifts, light clutch for city", "Practical: 24.5 cu ft cargo, room for sleeping/changing"],
      cons: ["Expensive: $29,400 for turbo + manual Sport Touring", "Loads of rev hang locks RPM while shifting", "Manual limits color choice to white, gray, or black"],
      sentiment: 0.6,
      review_year: 2022
    }
  ]
};

// Update each vehicle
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
console.log(`\n✅ Updated ${updated}/5 vehicles`);
console.log('✅ Data written to merged_by_vehicle.json');
