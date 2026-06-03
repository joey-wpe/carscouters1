import { prisma } from './db'
import { calculateScore } from './scoring'
import { estimateSalesVolume } from './nhtsa'
import fs from 'fs'
import path from 'path'

export type BudgetFilter = 'under-15k' | '15k-25k' | '25k-35k' | 'over-35k' | 'all'
export type CategoryFilter = 'sedan' | 'suv' | 'truck' | 'performance' | 'luxury' | 'ev' | 'all'
export type SortOption = 'score-asc' | 'score-desc' | 'cost-asc' | 'price-asc'

export interface RankingsFilters {
  budget?: BudgetFilter
  category?: CategoryFilter
  sort?: SortOption
}

export interface RankedVehicle {
  id: string
  slug: string
  name: string
  spec: string
  make: string
  model: string
  yearStart: number
  yearEnd: number
  score: number
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
  categories: string[]
  typicalUsedPriceUsd: number
  est5yrCostLow: number
  est5yrCostHigh: number
  imageUrl: string | null
  topIssue: {
    severity: 1 | 2 | 3
    title: string
    description: string
  } | null
  maintTotalUsd: number
  criticsScore: number
  tomatometer: number
  reviewCount: number
}

const MEDIAN_MILEAGE: Record<string, number> = {
  sedan: 55000,
  suv: 50000,
  truck: 60000,
  performance: 45000,
  luxury: 40000,
  ev: 35000,
}

export async function getRankedVehicles(
  filters: RankingsFilters = {}
): Promise<RankedVehicle[]> {
  const { budget = 'all', category = 'all', sort = 'score-desc' } = filters

  // Load review data from merged_by_vehicle.json
  const reviewDataPath = path.join(process.cwd(), 'data', 'merged_by_vehicle.json')
  const reviewData = JSON.parse(fs.readFileSync(reviewDataPath, 'utf-8'))

  // Fetch all vehicles with their issues
  const vehicles = await prisma.vehicle.findMany({
    include: {
      issues: {
        orderBy: {
          severity: 'desc',
        },
        // Fetch ALL issues for accurate scoring, not just 1
      },
      scoreCache: true,
    },
  })

  // Transform to ranked vehicles
  const rankedVehicles: RankedVehicle[] = []

  for (const vehicle of vehicles) {
    // Deduplicate issues by title (keep highest severity)
    const uniqueIssues = vehicle.issues.reduce((acc, issue) => {
      const existing = acc.find(i => i.title === issue.title)
      if (!existing) {
        acc.push(issue)
      } else if (issue.severity > existing.severity) {
        const index = acc.indexOf(existing)
        acc[index] = issue
      }
      return acc
    }, [] as typeof vehicle.issues)

    // Skip vehicles with no issues (no data)
    if (uniqueIssues.length === 0) {
      continue
    }

    // Use deduplicated issues for scoring
    const vehicleIssues = uniqueIssues

    // Categories is now native JSON type from PostgreSQL
    const categories = Array.isArray(vehicle.categories)
      ? vehicle.categories as string[]
      : JSON.parse(vehicle.categories as string) as string[]

    // Apply category filter
    if (category !== 'all' && !categories.includes(category)) {
      continue
    }

    // Apply budget filter
    if (budget !== 'all' && vehicle.typicalUsedPriceUsd) {
      const price = vehicle.typicalUsedPriceUsd
      if (budget === 'under-15k' && price >= 15000) continue
      if (budget === '15k-25k' && (price < 15000 || price >= 25000)) continue
      if (budget === '25k-35k' && (price < 25000 || price >= 35000)) continue
      if (budget === 'over-35k' && price < 35000) continue
    }

    // Skip if no price and budget filter is active
    if (budget !== 'all' && !vehicle.typicalUsedPriceUsd) {
      continue
    }

    // Determine median mileage for this vehicle's primary category
    const primaryCategory = categories[0] || 'sedan'
    const medianMileage = MEDIAN_MILEAGE[primaryCategory] || 50000

    // Check for cached score
    const mileageBucket = `${Math.floor(medianMileage / 25000) * 25}k-${Math.ceil(medianMileage / 25000) * 25}k`
    let cachedScore = vehicle.scoreCache.find(
      cache => cache.mileageBucket === mileageBucket
    )

    // If no cached score, calculate it
    if (!cachedScore) {
      const scoringResult = calculateScore({
        nhtsaRecallCount: 0, // Would fetch from NHTSA in production
        nhtsaComplaintCount: vehicle.nhtsaComplaintCount || 0,
        estimatedSalesVolume: estimateSalesVolume(
          vehicle.make,
          vehicle.yearStart,
          vehicle.yearEnd
        ),
        criticalIssues: vehicleIssues.map(issue => ({
          severity: issue.severity,
          confidence: issue.confidence,
          mileageOnsetLow: issue.mileageOnsetLow || undefined,
          mileageOnsetHigh: issue.mileageOnsetHigh || undefined,
          repairCostLowUsd: issue.repairCostLowUsd || undefined,
          repairCostHighUsd: issue.repairCostHighUsd || undefined,
          component: issue.component,
        })),
        currentMileage: medianMileage,
      })

      cachedScore = {
        id: '',
        vehicleId: vehicle.id,
        mileageBucket,
        score: scoringResult.score,
        grade: scoringResult.grade,
        est5yrCostLow: scoringResult.est5yrCostLow,
        est5yrCostHigh: scoringResult.est5yrCostHigh,
        computedAt: new Date(),
      }
    }

    const topIssue = vehicleIssues[0]
      ? {
          severity: vehicleIssues[0].severity as 1 | 2 | 3,
          title: vehicleIssues[0].title,
          description: vehicleIssues[0].description.substring(0, 120),
        }
      : null

    const yearRange = vehicle.yearStart === vehicle.yearEnd
      ? `${vehicle.yearStart}`
      : `${vehicle.yearStart}–${vehicle.yearEnd}`

    // Get review data for this vehicle and filter out placeholder reviews
    const vehicleReviews = reviewData[vehicle.slug]
    const allReviews = vehicleReviews?.reviews ?? []
    const validReviews = allReviews.filter((r: any) => {
      // Filter by generation year range - only include reviews for this generation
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

    // Calculate critics score and tomatometer from valid reviews
    let criticsScore = 0
    let tomatometer = 0
    const reviewCount = validReviews.length

    if (validReviews.length > 0) {
      // Recalculate aggregate score with tier weighting
      const tier1Reviews = validReviews.filter((r: any) => r.source_tier === 1)
      const tier2Reviews = validReviews.filter((r: any) => r.source_tier === 2)

      const tier1Sum = tier1Reviews.reduce((sum: number, r: any) => sum + (r.score * 1.5), 0)
      const tier2Sum = tier2Reviews.reduce((sum: number, r: any) => sum + (r.score * 1.0), 0)
      const tier1Weight = tier1Reviews.length * 1.5
      const tier2Weight = tier2Reviews.length * 1.0

      criticsScore = Math.round((tier1Sum + tier2Sum) / (tier1Weight + tier2Weight))

      // Calculate tomatometer (% of "Recommended" reviews)
      const recommendedCount = validReviews.filter((r: any) => r.verdict === 'Recommended').length
      tomatometer = Math.round((recommendedCount / validReviews.length) * 100)
    }

    rankedVehicles.push({
      id: vehicle.id,
      slug: vehicle.slug,
      name: `${yearRange} ${vehicle.make} ${vehicle.model}`,
      spec: `${vehicle.engine || 'N/A'} · ${vehicle.typicalUsedPriceUsd ? `$${(vehicle.typicalUsedPriceUsd / 1000).toFixed(0)}k avg` : 'Price N/A'}`,
      make: vehicle.make,
      model: vehicle.model,
      yearStart: vehicle.yearStart,
      yearEnd: vehicle.yearEnd,
      score: cachedScore.score,
      grade: cachedScore.grade as 'A' | 'B' | 'C' | 'D' | 'F',
      categories,
      typicalUsedPriceUsd: vehicle.typicalUsedPriceUsd || 0,
      est5yrCostLow: cachedScore.est5yrCostLow,
      est5yrCostHigh: cachedScore.est5yrCostHigh,
      imageUrl: vehicle.imageUrl,
      topIssue,
      maintTotalUsd: vehicle.maintTotalUsd || 0,
      criticsScore,
      tomatometer,
      reviewCount,
    })
  }

  // Apply sorting
  rankedVehicles.sort((a, b) => {
    switch (sort) {
      case 'score-desc':
        return b.score - a.score
      case 'score-asc':
        return a.score - b.score
      case 'cost-asc':
        return a.est5yrCostLow - b.est5yrCostLow
      case 'price-asc':
        return a.typicalUsedPriceUsd - b.typicalUsedPriceUsd
      default:
        return b.score - a.score
    }
  })

  return rankedVehicles
}
