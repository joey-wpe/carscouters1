#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/merged_by_vehicle.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const vehicleReviews = {
  'mazda-cx5-2017': [
    {
      source_name: "Consumer Reports",
      source_domain: "consumerreports.org",
      source_tier: 1,
      source_url: "https://www.consumerreports.org/cars/mazda/cx-5/2017/overview",
      verdict: "Recommended",
      score: 82,
      excerpt: "The 2017 CX-5 is one of the more desirable models in the compact SUV class with vastly improved ride comfort, noise isolation, and interior quality over the previous generation. It retains most of the sporty handling enjoyment while achieving 26 mpg combined. Road noise remains pronounced and the infotainment system takes time to master. Standard low-speed automatic emergency braking across all trims.",
      pros: ["Vastly improved ride comfort and cabin quality vs predecessor", "Retains sporty handling from first generation", "Standard low-speed AEB across all trim levels"],
      cons: ["Road noise still pronounced despite improvements", "Infotainment system has learning curve with console knob", "Early 2.0L engine underpowered - 2.5L recommended"],
      sentiment: 0.6,
      review_year: 2017
    },
    {
      source_name: "The Drive",
      source_domain: "thedrive.com",
      source_tier: 2,
      source_url: "https://www.thedrive.com/new-cars/20923/2018-mazda-cx-5-grand-touring-review-slaying-with-suburbanites-if-lacking-in-space",
      verdict: "Recommended",
      score: 75,
      excerpt: "The CX-5 is perhaps the best-looking vehicle in its class with refined quiet cabin featuring premium materials and minimal wind noise. IIHS Top Safety Pick with standard blind spot monitoring. However, the 2.5L engine is underpowered especially during highway merges, and cargo space (59.6 cu ft max) significantly trails CR-V (75.8) and RAV4 (73.4). Lacks Apple CarPlay/Android Auto in 2018.",
      pros: ["Best-in-class styling that turns heads", "Refined quiet cabin with premium materials and heated rear seats", "IIHS Top Safety Pick with standard blind spot monitoring"],
      cons: ["2.5L engine underpowered during high-stakes highway merges", "Limited cargo: 59.6 cu ft vs CR-V's 75.8 and RAV4's 73.4", "No Apple CarPlay or Android Auto in 2018 model"],
      sentiment: 0.5,
      review_year: 2018
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/the-2017-mazda-cx-5-is-still-the-crossover-for-people-w-1793234420/",
      verdict: "Recommended",
      score: 75,
      excerpt: "The 2017 CX-5 delivers sharp handling with G-Vectoring Control making steering linear and predictable, significantly quieter cabin from improved aerodynamics, and excellent adaptive cruise that works smoothly to full stops. Lacks power when accelerating - engine produces noise but little speed sensation. Suffers over rough terrain with insufficient suspension travel. Missing Apple CarPlay and Android Auto.",
      pros: ["Sharp handling with linear predictable steering via G-Vectoring", "Significantly quieter cabin from improved aerodynamics and sealing", "Excellent adaptive cruise works smoothly to full stops"],
      cons: ["Lacks power - throttle produces noise but little speed sensation", "Poor ride over rough terrain with insufficient suspension travel", "No Apple CarPlay or Android Auto integration"],
      sentiment: 0.5,
      review_year: 2017
    }
  ],
  'honda-crv-2017-1.5t': [
    {
      source_name: "Consumer Reports",
      source_domain: "consumerreports.org",
      source_tier: 1,
      source_url: "https://www.consumerreports.org/cars/honda/cr-v/2017/overview",
      verdict: "Recommended",
      score: 85,
      excerpt: "A top-performing compact SUV delivering 29 mpg EPA with responsive 1.5L turbo, very comfortable roomy interior particularly in rear seats, and more upscale feel. Standard forward collision warning and AEB (except base LX) with 5-star NHTSA crash rating. Touch screen infotainment logic isn't intuitive, road noise persists despite improvements, and LaneWatch camera system is distracting vs real blind spot detection.",
      pros: ["Impressive 29 mpg EPA with responsive 1.5L turbo engine", "Very comfortable and roomy, especially rear seat, upscale feel", "Standard FCW and AEB (except base), 5-star NHTSA crash rating"],
      cons: ["Touch screen infotainment logic not particularly intuitive", "Road noise suppressed but still noticeable", "LaneWatch camera distracting, no substitute for real BSD"],
      sentiment: 0.7,
      review_year: 2017
    },
    {
      source_name: "The Drive",
      source_domain: "thedrive.com",
      source_tier: 2,
      source_url: "https://www.thedrive.com/new-cars/11165/the-2017-honda-cr-v-quick-car-review",
      verdict: "Recommended",
      score: 82,
      excerpt: "The 2017 CR-V delivers strong fuel economy (28 city/34 highway MPG) and improved power with new turbocharged 1.5L producing 190 HP, well-equipped Touring trim at $32,395. 0-60 in 7.6 seconds won't thrill enthusiasts, 7.0-inch screen trails competitors' 8.0-inch displays, and generic crossover feel lacks standout character. Easy to drive and predictable for families and weekend adventures.",
      pros: ["Strong fuel economy: 28 city/34 highway MPG", "Improved power: turbo 1.5L produces 190 HP upgrade", "Value pricing: well-equipped Touring at $32,395"],
      cons: ["Modest performance: 7.6-second 0-60 won't thrill enthusiasts", "Smaller 7.0-inch screen trails competitors' 8.0-inch offerings", "Generic crossover feel lacks standout character"],
      sentiment: 0.6,
      review_year: 2017
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/2017-honda-cr-v-here-is-why-everyone-is-buying-these-t-1790764890/",
      verdict: "Recommended",
      score: 80,
      excerpt: "The CR-V excels with best-in-class 76 cubic feet cargo capacity, impressive 1.5L turbo (190 HP/179 lb-ft) paired with smooth CVT, and ride quality as smooth as a cloud rivaling European luxury vehicles. However, infotainment is a total disaster with unintuitive controls and laggy interface making basic functions literally impossible. Overly intrusive safety systems can't fully disable traction/stability control.",
      pros: ["Best-in-class cargo: 76 cu ft with seats folded", "Impressive 1.5L turbo with smooth CVT delivers predictable power", "Ride quality smooth as cloud, noise isolation rivals luxury vehicles"],
      cons: ["Terrible infotainment: total disaster with unintuitive laggy interface", "Overly intrusive safety: can't fully disable traction/stability control", "Safety tech weather sensitive: sensors covered by snow disable features"],
      sentiment: 0.6,
      review_year: 2017
    }
  ],
  'toyota-rav4-2019-2.5': [
    {
      source_name: "Consumer Reports",
      source_domain: "consumerreports.org",
      source_tier: 1,
      source_url: "https://www.consumerreports.org/cars/toyota/rav4/2019/overview/",
      verdict: "Recommended",
      score: 75,
      excerpt: "The redesigned 2019 RAV4 no longer ranks among best in class in CR road tests despite historical segment leadership. Achieves excellent fuel economy (27 mpg non-hybrid, 37 mpg hybrid) with comprehensive standard Toyota Safety Sense (FCW, AEB with pedestrian detection, LDW, LKA) and 5-star NHTSA crash rating. Ride is stiff and jumpy with noisy engine hurting experience. Standard Apple CarPlay but no Android Auto until 2020.",
      pros: ["Excellent fuel economy: 27 mpg standard, 37 mpg hybrid", "Comprehensive standard Toyota Safety Sense suite", "5-star NHTSA overall, IIHS Good in major crash tests"],
      cons: ["Stiff and jumpy ride with noisy engine", "No Android Auto until 2020 (Apple CarPlay standard)", "Handling and dynamics fell short of class leaders"],
      sentiment: 0.5,
      review_year: 2019
    },
    {
      source_name: "The Drive",
      source_domain: "thedrive.com",
      source_tier: 2,
      source_url: "https://www.thedrive.com/new-cars/27085/2019-toyota-rav4-adventure-review",
      verdict: "Recommended",
      score: 78,
      excerpt: "The redesigned RAV4 is dramatically improved with bold masculine styling featuring distinctive trapezoidal grille, impressive 33 mpg highway (Hybrid: 41/37 mpg), and enhanced 8.5-inch ground clearance with advanced AWD handling surprisingly tough terrain. However, engine is noisy and unrefined - dutiful at best with metallic gnashing-of-teeth racket. Adventure trim pricing climbs steeply to $39,634 loaded. Rear legroom gives up inches to class leaders.",
      pros: ["Bold masculine styling: handsome outdoorsy design", "Impressive fuel economy: 33 mpg highway, Hybrid 41/37 mpg", "Enhanced capability: 8.5-inch clearance, advanced AWD"],
      cons: ["Noisy unrefined engine: metallic gnashing racket", "Steep pricing: Adventure loaded climbs to $39,634", "Limited rear space vs class leaders"],
      sentiment: 0.6,
      review_year: 2019
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/the-2019-toyota-rav4-can-almost-do-it-all-1834282110/",
      verdict: "Recommended",
      score: 72,
      excerpt: "A practical reliable crossover perfect for everyday tasks with excellent cargo versatility (fits 55-inch TV box, guitar, suitcase, three bankers boxes, video gear, two passengers comfortably), comfortable user-friendly controls, and stylish interior with attractive leather and orange trim accents. 8-speed transmission is sluggish - at best slow, at worst dopey with constant shifting. Engine uninspiring for highway merges with tinny four-cylinder drone. No Android Auto.",
      pros: ["Excellent cargo versatility and space", "Comfortable user-friendly with intuitive controls and visibility", "Stylish interior with attractive leather and trim accents"],
      cons: ["Sluggish 8-speed: slow at best, dopey at worst", "Uninspiring engine with tinny four-cylinder drone above 4k RPM", "No Android Auto (only Apple CarPlay and Alexa)"],
      sentiment: 0.4,
      review_year: 2019
    }
  ],
  'toyota-tacoma-2016-3.5': [
    {
      source_name: "Consumer Reports",
      source_domain: "consumerreports.org",
      source_tier: 1,
      source_url: "https://www.consumerreports.org/cars/toyota/tacoma/2016/overview/",
      verdict: "Recommended",
      score: 70,
      excerpt: "A rugged utilitarian compact pickup prioritizing off-road capability and reliability over comfort. Excellent off-road capability particularly in TRD versions, strong Toyota reliability, holds value surprisingly well making bargain used ones hard to find. However, ride is stiff with ponderous handling and very loud cabin. Driving position awkwardly low with high floor and low roof making access tricky. Rudimentary interior materials.",
      pros: ["Excellent off-road capability especially TRD versions", "Strong Toyota reliability tradition", "Holds value well, scarce bargain used examples"],
      cons: ["Stiff ride, ponderous handling, very loud cabin", "Driving position awkwardly low, tricky access", "Rudimentary interior materials"],
      sentiment: 0.4,
      review_year: 2016
    },
    {
      source_name: "The Drive",
      source_domain: "thedrive.com",
      source_tier: 2,
      source_url: "https://www.thedrive.com/new-cars/3109/2016-toyota-tacoma-trd-4x4-quick-review",
      verdict: "Recommended",
      score: 75,
      excerpt: "The Tacoma TRD 4×4 is right-sized - not too big, not too small with excellent maneuverability in tight parking and city streets, smooth ride quality with good ground clearance on highways and rough roads, and cargo versatility with crew cab and bed handling 8-foot steel shelves. Lighter on muscle - can't carry or tow as much as full-size trucks. Interior spartan though well-made like Corolla. Modest 20 mpg city fuel economy.",
      pros: ["Right-sized: excellent maneuverability in tight spaces", "Smooth ride quality with good ground clearance", "Cargo versatility: crew cab and bed with tie-downs"],
      cons: ["Lighter muscle: can't carry or tow like full-size trucks", "Basic spartan interior though well-made", "Modest fuel economy: 20 mpg city, 18/23 EPA"],
      sentiment: 0.5,
      review_year: 2016
    },
    {
      source_name: "Jalopnik",
      source_domain: "jalopnik.com",
      source_tier: 2,
      source_url: "https://www.jalopnik.com/the-2016-toyota-tacoma-a-spicy-taco-that-doesnt-taste-1724495355/",
      verdict: "Mixed",
      score: 68,
      excerpt: "The 2016 Tacoma is capable off-roader but not revolutionary. Excellent off-road performance with good clearance and available TRD features, improved V6 power (278 HP, up 42 HP) with better fuel economy than predecessor, and class-leading 1,620 lb payload (up 200 lb). Disappointing fuel economy - four-cylinder worse highway MPG than 2015, V6 trails Colorado's efficiency. Unremarkable on-road - feels floaty with unimpressive handling. Doesn't taste sufficiently new vs GM competitors.",
      pros: ["Excellent off-road capability with good clearance and TRD features", "Improved V6: 278 HP (up 42 HP) with better fuel economy", "Class-leading payload: 1,620 lbs (up 200 lbs)"],
      cons: ["Disappointing fuel economy vs competitors and predecessor", "Unremarkable on-road: floaty feel, unimpressive handling", "Not sufficiently new - retains old platform vs GM rivals"],
      sentiment: 0.3,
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
