import { notFound } from 'next/navigation'
import Image from 'next/image'
import { prisma } from '@/lib/db'
import fs from 'fs'
import path from 'path'

// Load review data
const reviewDataPath = path.join(process.cwd(), 'data', 'merged_by_vehicle.json')
const reviewData = JSON.parse(fs.readFileSync(reviewDataPath, 'utf-8'))

export async function generateStaticParams() {
  const vehicles = await prisma.vehicle.findMany({
    select: { slug: true },
  })

  return vehicles.map(vehicle => ({
    slug: vehicle.slug,
  }))
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { slug: params.slug },
  })

  if (!vehicle) {
    return {
      title: 'Vehicle Not Found | CarScouters',
    }
  }

  const yearRange = vehicle.yearStart === vehicle.yearEnd
    ? `${vehicle.yearStart}`
    : `${vehicle.yearStart}–${vehicle.yearEnd}`

  return {
    title: `${yearRange} ${vehicle.make} ${vehicle.model} Review & Reliability | CarScouters`,
    description: `Expert reviews and reliability data for ${yearRange} ${vehicle.make} ${vehicle.model}. View critic scores, pros/cons, and known issues.`,
  }
}

export default async function VehiclePage({
  params,
}: {
  params: { slug: string }
}) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { slug: params.slug },
    include: {
      issues: {
        orderBy: { severity: 'desc' },
      },
    },
  })

  if (!vehicle) {
    notFound()
  }

  // Get review data for this vehicle
  const vehicleReviews = reviewData[params.slug]

  // Filter out reviews with insufficient content or placeholder scores
  const allReviews = vehicleReviews?.reviews ?? []
  const reviews = allReviews.filter((r: any) => {
    // Filter by generation year range - only show reviews for this generation
    if (r.review_year) {
      const reviewYear = parseInt(r.review_year)
      if (reviewYear < vehicle.yearStart || reviewYear > vehicle.yearEnd) {
        return false
      }
    }

    // Exclude reviews with score=50 and insufficient content (placeholder reviews)
    if (r.score === 50) {
      const hasValidExcerpt = r.excerpt &&
                             r.excerpt.length > 20 &&
                             !r.excerpt.toLowerCase().includes('insufficient') &&
                             !r.excerpt.toLowerCase().includes('no review content')
      if (!hasValidExcerpt) return false
    }

    // Must have an excerpt and it can't be a placeholder
    const hasValidExcerpt = r.excerpt &&
                           r.excerpt.length > 20 &&
                           !r.excerpt.toLowerCase().includes('insufficient') &&
                           !r.excerpt.toLowerCase().includes('no review content')

    return hasValidExcerpt
  })

  // Recalculate scores based on filtered reviews
  let criticsScore = 0
  let ownerScore = 75 // Dummy data - will be calculated from Reddit/forum data in future

  if (reviews.length > 0) {
    // Recalculate aggregate score with tier weighting
    const tier1Reviews = reviews.filter((r: any) => r.source_tier === 1)
    const tier2Reviews = reviews.filter((r: any) => r.source_tier === 2)

    const tier1Sum = tier1Reviews.reduce((sum: number, r: any) => sum + (r.score * 1.5), 0)
    const tier2Sum = tier2Reviews.reduce((sum: number, r: any) => sum + (r.score * 1.0), 0)
    const tier1Weight = tier1Reviews.length * 1.5
    const tier2Weight = tier2Reviews.length * 1.0

    criticsScore = Math.round((tier1Sum + tier2Sum) / (tier1Weight + tier2Weight))
  }

  const reviewCount = reviews.length

  // Determine if CarScouters Certified (critics score >= 70 and owner score >= 60)
  const isCertified = criticsScore >= 70 && ownerScore >= 60

  const yearRange = vehicle.yearStart === vehicle.yearEnd
    ? `${vehicle.yearStart}`
    : `${vehicle.yearStart}–${vehicle.yearEnd}`

  // Extract pros and cons from top 3 tier-1 reviews
  const tier1Reviews = reviews.filter((r: any) => r.source_tier === 1).slice(0, 3)
  const allPros = tier1Reviews.flatMap((r: any) => r.pros || []).filter((p: string) => p && p !== 'N/A')
  const allCons = tier1Reviews.flatMap((r: any) => r.cons || []).filter((c: string) => c && c !== 'N/A')

  // Get unique pros/cons (take first 3-4)
  const topPros = allPros.slice(0, 3)
  const topCons = allCons.slice(0, 3)

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Image Section */}
      <div className="relative h-[500px] bg-gray-900">
        {vehicle.imageUrl && (
          <Image
            src={vehicle.imageUrl}
            alt={`${yearRange} ${vehicle.make} ${vehicle.model}`}
            fill
            className="object-cover opacity-90"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        {/* Overlay Content */}
        <div className="absolute bottom-0 left-0 right-0">
          <div className="max-w-[1280px] mx-auto px-6 pb-8">
            <h1 className="text-5xl font-bold text-white mb-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
              {yearRange} {vehicle.make} {vehicle.model}
            </h1>
            <p className="text-xl text-gray-200 mb-6">{vehicle.engine || 'Performance Sedan'}</p>

            {/* Scores */}
            <div className="flex items-center gap-6 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-2xl font-bold text-white">{criticsScore}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-white">Critics Score</span>
                  <span className="text-xs text-gray-300">{reviewCount} reviews</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-2xl font-bold text-white">{ownerScore}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-white">Owner Score</span>
                  <span className="text-xs text-gray-300">Coming soon</span>
                </div>
              </div>
              {isCertified && (
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-400 rounded-full shadow-lg">
                  <span className="text-sm">⭐</span>
                  <span className="text-sm font-bold text-gray-900">CarScouters Certified</span>
                </div>
              )}
            </div>

            {/* Stat Pills */}
            <div className="flex flex-wrap gap-2">
              <div className="bg-white/90 backdrop-blur rounded-full px-4 py-1.5">
                <span className="text-sm font-semibold text-gray-900">{yearRange}</span>
              </div>
              {vehicle.engine && (
                <div className="bg-white/90 backdrop-blur rounded-full px-4 py-1.5">
                  <span className="text-sm font-semibold text-gray-900">{vehicle.engine}</span>
                </div>
              )}
              {vehicle.typicalUsedPriceUsd && (
                <div className="bg-white/90 backdrop-blur rounded-full px-4 py-1.5">
                  <span className="text-sm font-semibold text-gray-900">${(vehicle.typicalUsedPriceUsd / 1000).toFixed(0)}k</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Anchor Nav */}
      <div className="sticky top-20 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-[1280px] mx-auto px-6">
          <nav className="flex items-center gap-8 py-4 text-sm font-semibold text-gray-600">
            <a href="#reviews" className="hover:text-gray-900 transition-colors">Reviews</a>
            <a href="#issues" className="hover:text-gray-900 transition-colors">Issues</a>
            <a href="#for-sale" className="hover:text-gray-900 transition-colors">For Sale</a>
          </nav>
        </div>
      </div>

      {/* Main Content + Sidebar */}
      <div className="max-w-[1280px] mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-8">
          {/* Main Content */}
          <div className="space-y-6">

            {/* What Scouts Say */}
            {reviews.length > 0 && (
              <section>
                <h2 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>What Scouts Say</h2>

                <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm mb-3">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Critics Consensus</h3>
                  <p className="text-base text-gray-700 leading-relaxed">
                    {reviews[0]?.excerpt || 'Expert reviews highlight the strengths and areas for improvement.'}
                  </p>
                </div>

                <a href="#reviews" className="text-sm font-semibold text-blue-600 hover:text-blue-800">
                  Read full reviews ↓
                </a>
              </section>
            )}

            {/* Reviews Section */}
            <section id="reviews" className="scroll-mt-32">
              <h2 className="text-3xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>Expert Reviews ({reviewCount})</h2>

              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review: any, idx: number) => (
                    <a
                      key={idx}
                      href={review.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block bg-white rounded-lg p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{review.source_name}</span>
                            {review.source_tier === 1 && (
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-semibold rounded">Tier 1</span>
                            )}
                          </div>
                          <p className="text-base text-gray-700 leading-relaxed mb-3">{review.excerpt}</p>
                        </div>
                        <div className="ml-4 flex flex-col items-center flex-shrink-0">
                          <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center shadow-sm mb-1">
                            <span className="text-xl font-bold text-white">{review.score}</span>
                          </div>
                          <span className={`text-xs font-semibold ${
                            review.verdict === 'Recommended' ? 'text-green-600' :
                            review.verdict === 'Not Recommended' ? 'text-red-600' :
                            'text-gray-600'
                          }`}>
                            {review.verdict === 'Recommended' ? '✓ Fresh' :
                             review.verdict === 'Not Recommended' ? '✗ Rotten' :
                             'Mixed'}
                          </span>
                        </div>
                      </div>

                      {/* Pros & Cons */}
                      {((review.pros && review.pros.length > 0 && review.pros[0] !== 'N/A') ||
                        (review.cons && review.cons.length > 0 && review.cons[0] !== 'N/A')) && (
                        <div className="grid grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                          {review.pros && review.pros.length > 0 && review.pros[0] !== 'N/A' && (
                            <div>
                              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Pros</h4>
                              <ul className="space-y-1.5">
                                {review.pros.slice(0, 3).filter((p: string) => p && p !== 'N/A').map((pro: string, i: number) => (
                                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                    <span className="text-green-500 flex-shrink-0">✓</span>
                                    <span>{pro}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {review.cons && review.cons.length > 0 && review.cons[0] !== 'N/A' && (
                            <div>
                              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Cons</h4>
                              <ul className="space-y-1.5">
                                {review.cons.slice(0, 3).filter((c: string) => c && c !== 'N/A').map((con: string, i: number) => (
                                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                    <span className="text-orange-500 flex-shrink-0">⚠</span>
                                    <span>{con}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </a>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-50 rounded-lg p-8 text-center border border-gray-200">
                  <p className="text-base text-gray-600">No expert reviews available yet for this vehicle.</p>
                </div>
              )}
            </section>

            {/* Known Issues */}
            {vehicle.issues.length > 0 && (
              <section id="issues" className="scroll-mt-32">
                <h2 className="text-3xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>Known Issues ({vehicle.issues.length})</h2>

                <div className="mb-6 bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">Note:</span> Data from NHTSA complaints, TSBs, and verified owner reports.
                  </p>
                </div>

                <div className="space-y-4">
                  {vehicle.issues.map((issue) => {
                    const severityMap: { [key: number]: string } = {
                      1: 'Low',
                      2: 'Moderate',
                      3: 'High',
                      4: 'Severe',
                      5: 'Extreme',
                    }
                    const severityLabel = severityMap[issue.severity] || 'Unknown'
                    const avgCost = issue.repairCostLowUsd && issue.repairCostHighUsd
                      ? ((issue.repairCostLowUsd + issue.repairCostHighUsd) / 2)
                      : null

                    return (
                      <div key={issue.id} className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-100 px-3 py-1 rounded">{issue.component}</span>
                            <h3 className="text-xl font-bold text-gray-900 mt-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>{issue.title}</h3>
                          </div>
                          <div className="flex gap-2">
                            <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                              issue.severity >= 4 ? 'bg-red-50 text-red-700' :
                              issue.severity >= 3 ? 'bg-orange-50 text-orange-700' :
                              issue.severity >= 2 ? 'bg-yellow-50 text-yellow-700' :
                              'bg-green-50 text-green-700'
                            }`}>
                              {severityLabel}
                            </span>
                          </div>
                        </div>
                        <p className="text-base text-gray-700 mb-4 leading-relaxed">{issue.description}</p>
                        <div className="flex items-center justify-between text-sm">
                          <div>
                            {avgCost && (
                              <span className="font-semibold text-gray-600">Est. Repair: <span className="text-gray-900">${avgCost.toLocaleString()}</span></span>
                            )}
                          </div>
                          {issue.sourceUrl && (
                            <a href={issue.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 font-semibold">
                              View Source →
                            </a>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )}

            {/* Find Your Car */}
            <section id="for-sale" className="scroll-mt-32">
              <h2 className="text-3xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>Find Your {vehicle.model}</h2>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-12 shadow-sm">
                <div className="max-w-2xl mx-auto text-center">
                  <p className="text-lg font-semibold text-gray-900 mb-6">
                    Browse available listings on CarGurus
                  </p>
                  <a
                    href={`https://www.cargurus.com/Cars/inventorylisting/viewDetailsFilterViewInventoryListing.action?sourceContext=carGurusHomePageModel&entitySelectingHelper.selectedEntity=${vehicle.make}_${vehicle.model}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block bg-gray-900 text-white font-semibold px-8 py-4 rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    View Listings →
                  </a>
                  <p className="text-sm text-gray-600 mt-4">
                    Find the best deals from trusted dealers nationwide
                  </p>
                </div>
              </div>
            </section>

          </div>

          {/* Sticky Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-28 bg-white rounded-lg p-6 border border-gray-200 shadow-sm">

              {/* Compact Scores */}
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center shadow-sm mb-2">
                    <span className="text-2xl font-bold text-white">{criticsScore}</span>
                  </div>
                  <span className="text-xs font-semibold text-gray-600">Critics</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center shadow-sm mb-2">
                    <span className="text-2xl font-bold text-white">{ownerScore}</span>
                  </div>
                  <span className="text-xs font-semibold text-gray-600">Owners</span>
                </div>
              </div>

              {/* CarScouters Certified Badge */}
              {isCertified && (
                <div className="flex items-center gap-2 mb-6 pb-6 border-b border-gray-100">
                  <span className="text-base">⭐</span>
                  <span className="text-sm font-semibold text-gray-900">CarScouters Certified</span>
                </div>
              )}

              {/* The Verdict */}
              {(topPros.length > 0 || topCons.length > 0) && (
                <div className="mb-6 pb-6 border-b border-gray-100">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">The Verdict</h3>

                  {/* Pros */}
                  {topPros.length > 0 && (
                    <div className="mb-4">
                      <div className="space-y-2">
                        {topPros.map((pro: string, i: number) => (
                          <div key={i} className="flex items-start gap-2">
                            <span className="text-emerald-500 text-sm flex-shrink-0">✓</span>
                            <span className="text-sm text-gray-700 leading-snug">{pro.length > 50 ? pro.substring(0, 50) + '...' : pro}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Cons */}
                  {topCons.length > 0 && (
                    <div>
                      <div className="space-y-2">
                        {topCons.map((con: string, i: number) => (
                          <div key={i} className="flex items-start gap-2">
                            <span className="text-orange-500 text-sm flex-shrink-0">⚠</span>
                            <span className="text-sm text-gray-700 leading-snug">{con.length > 50 ? con.substring(0, 50) + '...' : con}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Jump To */}
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Jump To</h3>
                <nav className="space-y-2">
                  <a href="#reviews" className="block w-full text-left text-sm text-gray-600 hover:text-gray-900 transition-colors py-1 flex items-center gap-2">
                    <span className="text-gray-400">→</span> Reviews
                  </a>
                  {vehicle.issues.length > 0 && (
                    <a href="#issues" className="block w-full text-left text-sm text-gray-600 hover:text-gray-900 transition-colors py-1 flex items-center gap-2">
                      <span className="text-gray-400">→</span> Known Issues
                    </a>
                  )}
                  <a href="#for-sale" className="block w-full text-left text-sm text-gray-600 hover:text-gray-900 transition-colors py-1 flex items-center gap-2">
                    <span className="text-gray-400">→</span> For Sale
                  </a>
                </nav>
              </div>

            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
