import { GradeBadge } from './GradeBadge'
import { IssueCard } from './IssueCard'
import { WarrantyCTA } from './WarrantyCTA'
import { type Grade } from '@/lib/scoring'

interface Issue {
  component: string
  title: string
  description: string
  severity: number
  prevalenceTier?: string | null
  mileageOnsetLow?: number | null
  mileageOnsetHigh?: number | null
  repairCostLowUsd?: number | null
  repairCostHighUsd?: number | null
  sourceType: string
}

interface ScoreCardProps {
  grade: Grade
  score: number
  vehicleName: string
  est5yrCostLow: number
  est5yrCostHigh: number
  issues: Issue[]
}

export function ScoreCard({
  grade,
  score,
  vehicleName,
  est5yrCostLow,
  est5yrCostHigh,
  issues,
}: ScoreCardProps) {
  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Score Summary */}
      <div className="bg-white border border-border rounded-lg p-10 shadow-soft">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-10">
          <GradeBadge grade={grade} score={score} size="lg" />

          <div className="flex-1">
            <h1 className="font-display text-5xl text-black mb-8 leading-none tracking-tight">
              {vehicleName}
            </h1>

            <div className="grid grid-cols-2 gap-8">
              <div>
                <div className="font-mono text-[10px] text-black/40 uppercase tracking-widest mb-2">
                  Reliability Score
                </div>
                <div className="font-display text-5xl text-black">{score}</div>
                <div className="text-sm text-black/50 font-light">out of 100</div>
              </div>

              <div>
                <div className="font-mono text-[10px] text-black/40 uppercase tracking-widest mb-2">
                  Est. 5-Year Repair Cost
                </div>
                <div className="font-display text-5xl text-black">
                  ${(est5yrCostLow / 1000).toFixed(0)}k
                </div>
                <div className="text-sm text-black/50 font-light">
                  to ${(est5yrCostHigh / 1000).toFixed(0)}k
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Warranty CTA - Only for D/F grades */}
      {(grade === 'D' || grade === 'F') && <WarrantyCTA />}

      {/* Known Issues */}
      {issues.length > 0 ? (
        <div>
          <div className="mb-7">
            <h2 className="font-display text-4xl text-black mb-2">
              Known Issues
            </h2>
            <p className="text-sm text-black/50 font-mono">
              {issues.length} documented {issues.length === 1 ? 'issue' : 'issues'} for this vehicle
            </p>
          </div>
          <div className="space-y-5">
            {issues.map((issue, index) => (
              <IssueCard key={index} issue={issue} />
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-grade-a-light border border-grade-a/20 rounded-lg p-10 text-center">
          <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center mx-auto mb-5 border border-grade-a/20">
            <svg className="w-8 h-8 text-grade-a" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="font-display text-2xl text-black mb-2">
            No major known issues
          </p>
          <p className="text-sm text-black/60 font-light">
            This vehicle has no documented critical failure patterns in our database.
          </p>
        </div>
      )}
    </div>
  )
}
