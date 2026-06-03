import Image from 'next/image'
import { HeroCarousel } from './HomeClient'

export const metadata = {
  title: 'CarScouters - Expert Vehicle Reviews & Reliability Data',
  description: 'The most comprehensive vehicle review aggregator. Compare expert reviews from 21+ outlets and make smarter buying decisions.',
}

// Dummy data for sections
const dailyPick = {
  slug: 'lexus-is-f-2008',
  title: 'The Lexus IS-F: Best-Kept Secret in Our Database',
  subtitle: '2008–2014 Lexus IS-F',
  excerpt: 'While the BMW M3 and Audi RS4 dominated headlines, Lexus built a naturally-aspirated V8 sedan that\'s more reliable, cheaper to maintain, and just as fast. Our data shows it\'s the hidden gem of the sport sedan class.',
  criticsScore: 82,
  ownerScore: 88,
  imageUrl: null,
  whyToday: 'Values are rising 15% year-over-year, but they\'re still undervalued compared to German rivals.',
}

const browseQuestions = [
  { question: 'What\'s the most reliable used SUV under $25k?', slug: 'reliable-suv-under-25k' },
  { question: 'Which EVs have the lowest 5-year cost?', slug: 'affordable-evs' },
  { question: 'Best first car for a college student', slug: 'first-car-college' },
  { question: 'Highest-rated trucks for towing', slug: 'trucks-for-towing' },
]

const recentlyRescored = [
  {
    vehicle: '2022 Hyundai Tucson',
    oldGrade: 'B+',
    newGrade: 'B-',
    change: 'down',
    reason: 'New NHTSA complaints about engine failures at 40k miles',
    criticsScore: 72,
    ownerScore: 65,
  },
  {
    vehicle: '2020 Honda Civic',
    oldGrade: 'A-',
    newGrade: 'A',
    change: 'up',
    reason: 'Long-term data shows no widespread issues after 100k miles',
    criticsScore: 89,
    ownerScore: 92,
  },
  {
    vehicle: '2021 Ford Bronco',
    oldGrade: 'C+',
    newGrade: 'C',
    change: 'down',
    reason: 'Roof panel failures now affecting 12% of owners per TSB data',
    criticsScore: 68,
    ownerScore: 58,
  },
]

const criticVsOwner = [
  {
    vehicle: 'BMW i4',
    criticsScore: 85,
    ownerScore: 68,
    gap: 17,
    narrative: 'Critics love',
  },
  {
    vehicle: 'Mitsubishi Mirage',
    criticsScore: 52,
    ownerScore: 78,
    gap: 26,
    narrative: 'Owners happy',
  },
  {
    vehicle: 'Tesla Model Y',
    criticsScore: 80,
    ownerScore: 65,
    gap: 15,
    narrative: 'Critics love',
  },
]

const comparisons = [
  { title: 'Civic Type R vs GR Corolla', slugs: ['honda-civic-typer-fl5', 'toyota-gr-corolla-2023'] },
  { title: 'Model Y vs EV6 vs Ioniq 5', slugs: ['tesla-modely-2020', 'kia-ev6-2022', 'hyundai-ioniq5-2022'] },
  { title: 'F-150 vs Silverado vs Ram 1500', slugs: ['ford-f150-2021-3.5t', 'chevrolet-silverado-2019-5.3', 'ram-1500-2019-3.6'] },
]

const topByCategory = [
  {
    category: 'Sedans',
    vehicles: [
      { name: '2020 Toyota Camry', criticsScore: 88, ownerScore: 82, slug: 'toyota-camry-2018', imageUrl: '/images/vehicles/toyota-camry-2018.jpg' },
      { name: '2021 Honda Accord', criticsScore: 86, ownerScore: 85, slug: 'honda-accord-2018-1.5t', imageUrl: '/images/vehicles/honda-accord-2018.jpg' },
      { name: '2022 Mazda6', criticsScore: 84, ownerScore: 79, slug: 'mazda-mazda6-2014', imageUrl: '/images/vehicles/mazda-mazda6-2014.jpg' },
    ],
  },
  {
    category: 'SUVs',
    vehicles: [
      { name: '2021 Mazda CX-5', criticsScore: 87, ownerScore: 84, slug: 'mazda-cx5-2017', imageUrl: '/images/vehicles/mazda-cx-5-2017.jpg' },
      { name: '2020 Honda CR-V', criticsScore: 85, ownerScore: 88, slug: 'honda-crv-2017-1.5t', imageUrl: '/images/vehicles/honda-cr-v-2017.jpg' },
      { name: '2022 Toyota RAV4', criticsScore: 83, ownerScore: 80, slug: 'toyota-rav4-2019-2.5', imageUrl: '/images/vehicles/toyota-rav4-2019.jpg' },
    ],
  },
  {
    category: 'Trucks',
    vehicles: [
      { name: '2021 Toyota Tacoma', criticsScore: 82, ownerScore: 86, slug: 'toyota-tacoma-2016-3.5', imageUrl: '/images/vehicles/toyota-tacoma-2016.jpg' },
      { name: '2020 Ford F-150', criticsScore: 80, ownerScore: 78, slug: 'ford-f150-2021-3.5t', imageUrl: '/images/vehicles/ford-f-150-2021.jpg' },
      { name: '2021 Honda Ridgeline', criticsScore: 79, ownerScore: 82, slug: 'honda-ridgeline-2017-3.5', imageUrl: '/images/vehicles/honda-ridgeline-2017.jpg' },
    ],
  },
  {
    category: 'Electric',
    vehicles: [
      { name: '2022 Hyundai Ioniq 5', criticsScore: 86, ownerScore: 81, slug: 'hyundai-ioniq5-2022', imageUrl: '/images/vehicles/hyundai-ioniq-5-2022.jpg' },
      { name: '2020 Tesla Model Y', criticsScore: 84, ownerScore: 79, slug: 'tesla-modely-2020', imageUrl: '/images/vehicles/tesla-model-y-2020.jpg' },
      { name: '2022 Kia EV6', criticsScore: 85, ownerScore: 83, slug: 'kia-ev6-2022', imageUrl: '/images/vehicles/kia-ev6-2022.jpg' },
    ],
  },
]

export default function HomePage() {
  return (
    <div className="bg-white min-h-screen">
      {/* 1. Multi-card Hero */}
      <HeroCarousel />

      <div className="max-w-[1280px] mx-auto px-6 py-8 space-y-16">
        {/* 2. Daily Pick */}
        <section>
          <div className="flex items-baseline justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
              Daily Pick
            </h2>
            <span className="text-sm text-gray-500">Updated daily</span>
          </div>

          <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="grid md:grid-cols-2 gap-0">
              {/* Large Image */}
              <div className="relative h-80 md:h-auto bg-gradient-to-br from-gray-100 to-gray-200">
                <Image
                  src="/images/vehicles/lexus-is-f-2008.jpg"
                  alt={dailyPick.subtitle}
                  fill
                  className="object-cover"
                />
              </div>

              {/* Content */}
              <div className="p-8 flex flex-col justify-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-3" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                  {dailyPick.title}
                </h3>
                <p className="text-sm text-gray-600 mb-2 font-semibold">{dailyPick.subtitle}</p>
                <p className="text-base text-gray-700 mb-6 leading-relaxed">{dailyPick.excerpt}</p>

                <div className="flex items-center gap-6 mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center">
                      <span className="text-lg font-bold text-white">{dailyPick.criticsScore}</span>
                    </div>
                    <span className="text-sm text-gray-600">Critics</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-lg font-bold text-white">{dailyPick.ownerScore}</span>
                    </div>
                    <span className="text-sm text-gray-600">Owners</span>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">Why today:</span> {dailyPick.whyToday}
                  </p>
                </div>

                <a
                  href={`/vehicles/${dailyPick.slug}`}
                  className="inline-block px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 text-sm font-semibold transition-colors"
                >
                  Read Full Analysis →
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Browse by Question */}
        <section>
          <h2 className="text-3xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
            Browse by Question
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {browseQuestions.map((item, idx) => (
              <a
                key={idx}
                href={`/browse/${item.slug}`}
                className="block bg-white rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow group border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <span className="text-base font-semibold text-gray-900 group-hover:text-gray-700" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                    {item.question}
                  </span>
                  <svg className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* 4. Recently Re-Scored */}
        <section>
          <h2 className="text-3xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
            Recently Re-Scored
          </h2>

          <div className="space-y-4">
            {recentlyRescored.map((item, idx) => (
              <div key={idx} className="bg-white rounded-lg p-5 shadow-sm border border-gray-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                        {item.vehicle}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-gray-100 rounded text-xs font-semibold text-gray-700">
                          {item.oldGrade}
                        </span>
                        <svg className={`w-4 h-4 ${item.change === 'down' ? 'text-red-600' : 'text-green-600'}`} fill="currentColor" viewBox="0 0 20 20">
                          {item.change === 'down' ? (
                            <path fillRule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          ) : (
                            <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                          )}
                        </svg>
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          item.change === 'down' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                        }`}>
                          {item.newGrade}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{item.reason}</p>
                  </div>

                  <div className="flex items-center gap-3 ml-4">
                    <div className="flex items-center gap-1.5">
                      <div className="w-9 h-9 bg-emerald-500 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-white">{item.criticsScore}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-9 h-9 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-white">{item.ownerScore}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Critic vs Owner Splits */}
        <section className="bg-gray-50 -mx-6 px-6 py-8 rounded-xl">
          <h2 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
            Critics vs Owners
          </h2>
          <p className="text-base text-gray-600 mb-8">Vehicles where experts and owners disagree most</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {criticVsOwner.map((item, idx) => (
              <div key={idx} className="bg-white rounded-lg p-5 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                  {item.vehicle}
                </h3>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Critics Score</span>
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 bg-emerald-500 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-white">{item.criticsScore}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Owner Score</span>
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-white">{item.ownerScore}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Gap</span>
                    <span className="text-base font-bold text-red-600">{item.gap} points</span>
                  </div>
                  <span className="text-sm text-gray-500 mt-1 block">{item.narrative}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. On Your Radar - Comparisons */}
        <section>
          <h2 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
            On Your Radar
          </h2>
          <p className="text-base text-gray-600 mb-6">Pre-built comparisons of vehicles people cross-shop</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {comparisons.map((item, idx) => (
              <a
                key={idx}
                href={`/compare?vehicles=${item.slugs.join(',')}`}
                className="block bg-white rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow group border border-gray-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-base font-bold text-gray-900" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                    {item.title}
                  </h3>
                  <svg className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <span className="text-sm text-gray-500">{item.slugs.length} vehicles</span>
              </a>
            ))}
          </div>
        </section>

        {/* 7. Top by Category */}
        <section>
          <div className="flex items-baseline justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
              Top by Category
            </h2>
            <a href="/rankings" className="text-sm font-semibold text-blue-600 hover:text-blue-800">
              View all rankings →
            </a>
          </div>

          <div className="space-y-12">
            {topByCategory.map((category, idx) => (
              <div key={idx}>
                <h3 className="text-xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                  {category.category}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {category.vehicles.map((vehicle, vIdx) => (
                    <a
                      key={vIdx}
                      href={`/vehicles/${vehicle.slug}`}
                      className="block bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow group"
                    >
                      {/* Vehicle Image */}
                      <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200">
                        <Image
                          src={vehicle.imageUrl}
                          alt={vehicle.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-3 left-3 px-3 py-1 bg-gray-900 text-white rounded-full text-xs font-bold">
                          #{vIdx + 1}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4">
                        <h4 className="text-base font-bold text-gray-900 mb-3" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                          {vehicle.name}
                        </h4>

                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                              <span className="text-xs font-bold text-white">{vehicle.criticsScore}</span>
                            </div>
                            <span className="text-xs text-gray-600">Critics</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                              <span className="text-xs font-bold text-white">{vehicle.ownerScore}</span>
                            </div>
                            <span className="text-xs text-gray-600">Owners</span>
                          </div>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 8. Newsletter Section */}
        <section className="bg-gradient-to-br from-blue-50 to-indigo-50 -mx-6 px-6 py-12 rounded-xl">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-3" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
              The Scout Newsletter
            </h2>
            <p className="text-base text-gray-700 mb-8">
              Weekly deep-dives into vehicle reliability data, score changes, and buying guides. Delivered every Sunday.
            </p>

            {/* Latest issue preview */}
            <div className="bg-white rounded-lg p-6 mb-8 text-left shadow-sm">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Latest Issue</span>
              <h3 className="text-xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                Why the 2020 Mazda3 is Underrated (and the 2021 Isn&apos;t)
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                A one-year difference completely changes the reliability story. We analyzed 847 complaints and 12 TSBs to find out why...
              </p>
              <a href="#" className="text-sm font-semibold text-blue-600 hover:text-blue-800">
                Read full issue →
              </a>
            </div>

            {/* Signup form */}
            <form className="flex gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gray-900 transition-colors"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 text-sm font-semibold transition-colors"
              >
                Subscribe
              </button>
            </form>
            <p className="text-sm text-gray-500 mt-3">Free. No spam. Unsubscribe anytime.</p>
          </div>
        </section>
      </div>
    </div>
  )
}
