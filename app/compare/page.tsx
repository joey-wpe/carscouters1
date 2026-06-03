import { prisma } from '@/lib/db'
import { CompareClient } from './CompareClient'
import { calculateScore } from '@/lib/scoring'
import { estimateSalesVolume } from '@/lib/nhtsa'

export const metadata = {
  title: 'Compare Vehicles | CarScouters',
  description: 'Compare up to 4 vehicles side by side. Compare reliability scores, user ratings, and maintenance costs.',
  keywords: 'compare cars, vehicle comparison, side by side comparison, car reliability comparison',
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: {
    vehicles?: string // comma-separated slugs
  }
}) {
  const vehicleSlugs = searchParams.vehicles?.split(',').filter(Boolean) || []

  // Fetch selected vehicles
  const vehicles = await Promise.all(
    vehicleSlugs.slice(0, 4).map(async (slug) => {
      const vehicle = await prisma.vehicle.findUnique({
        where: { slug },
        include: {
          issues: {
            orderBy: {
              severity: 'desc',
            },
          },
        },
      })

      if (!vehicle) return null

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

      const medianMileage = 50000
      const scoringResult = calculateScore({
        nhtsaRecallCount: 0,
        nhtsaComplaintCount: vehicle.nhtsaComplaintCount || 0,
        estimatedSalesVolume: estimateSalesVolume(
          vehicle.make,
          vehicle.yearStart,
          vehicle.yearEnd
        ),
        criticalIssues: uniqueIssues.map(issue => ({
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

      const yearRange = vehicle.yearStart === vehicle.yearEnd
        ? `${vehicle.yearStart}`
        : `${vehicle.yearStart}–${vehicle.yearEnd}`

      return {
        id: vehicle.id,
        slug: vehicle.slug,
        name: `${yearRange} ${vehicle.make} ${vehicle.model}`,
        make: vehicle.make,
        model: vehicle.model,
        yearStart: vehicle.yearStart,
        yearEnd: vehicle.yearEnd,
        engine: vehicle.engine,
        score: scoringResult.score,
        grade: scoringResult.grade,
        userRating: 4.5, // dummy
        maintenanceCost: vehicle.maintTotalUsd || 0,
        issueCount: uniqueIssues.length,
        imageUrl: vehicle.imageUrl,
      }
    })
  )

  const validVehicles = vehicles.filter((v): v is NonNullable<typeof v> => v !== null)

  // Get all available vehicles for selection
  const allVehicles = await prisma.vehicle.findMany({
    select: {
      slug: true,
      make: true,
      model: true,
      yearStart: true,
      yearEnd: true,
    },
    orderBy: [
      { make: 'asc' },
      { model: 'asc' },
      { yearStart: 'desc' },
    ],
  })

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Compare Vehicles
          </h1>
          <p className="text-sm text-gray-600">
            Compare up to 4 vehicles side by side
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <CompareClient
          selectedVehicles={validVehicles}
          allVehicles={allVehicles}
        />
      </div>
    </div>
  )
}
