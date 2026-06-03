import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { ScoreCard } from '@/components/ScoreCard'
import { calculateScore } from '@/lib/scoring'
import { estimateSalesVolume } from '@/lib/nhtsa'

export const metadata = {
  title: 'Vehicle Score Results | CarScouters',
  description: 'Reliability score results for your selected vehicle.',
}

export default async function ResultsPage({
  params,
}: {
  params: { slug: string }
}) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { slug: params.slug },
    include: {
      issues: {
        orderBy: {
          severity: 'desc',
        },
      },
    },
  })

  if (!vehicle) {
    notFound()
  }

  const medianMileage = 50000
  const scoringResult = calculateScore({
    nhtsaRecallCount: 0,
    nhtsaComplaintCount: 0,
    estimatedSalesVolume: estimateSalesVolume(
      vehicle.make,
      vehicle.yearStart,
      vehicle.yearEnd
    ),
    criticalIssues: vehicle.issues.map(issue => ({
      severity: issue.severity,
      confidence: issue.confidence,
      mileageOnsetLow: issue.mileageOnsetLow || undefined,
      mileageOnsetHigh: issue.mileageOnsetHigh || undefined,
      repairCostLowUsd: issue.repairCostLowUsd || undefined,
      repairCostHighUsd: issue.repairCostHighUsd || undefined,
    })),
    currentMileage: medianMileage,
  })

  const yearRange = vehicle.yearStart === vehicle.yearEnd
    ? `${vehicle.yearStart}`
    : `${vehicle.yearStart}–${vehicle.yearEnd}`

  return (
    <div className="bg-off-white min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="mb-10">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-black/50 hover:text-black transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Score Another Vehicle
          </a>
        </div>

        <ScoreCard
          grade={scoringResult.grade}
          score={scoringResult.score}
          vehicleName={`${yearRange} ${vehicle.make} ${vehicle.model}`}
          est5yrCostLow={scoringResult.est5yrCostLow}
          est5yrCostHigh={scoringResult.est5yrCostHigh}
          issues={vehicle.issues}
        />
      </div>
    </div>
  )
}
