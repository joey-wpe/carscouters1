export type Grade = 'A' | 'B' | 'C' | 'D' | 'F'

export interface ScoringInput {
  nhtsaRecallCount: number
  nhtsaComplaintCount: number
  estimatedSalesVolume: number
  criticalIssues: Array<{
    severity: number
    confidence: number
    mileageOnsetLow?: number
    mileageOnsetHigh?: number
    repairCostLowUsd?: number
    repairCostHighUsd?: number
    component?: string
  }>
  currentMileage: number
}

export interface ScoringResult {
  score: number
  grade: Grade
  est5yrCostLow: number
  est5yrCostHigh: number
  breakdown: {
    recallPenalty: number
    complaintPenalty: number
    criticalIssuePenalty: number
    mileageProximityPenalty: number
  }
}

export function scoreToGrade(score: number): Grade {
  if (score >= 85) return 'A'
  if (score >= 70) return 'B'
  if (score >= 55) return 'C'
  if (score >= 40) return 'D'
  return 'F'
}

export function calculateScore(input: ScoringInput): ScoringResult {
  let totalPenalty = 0
  const breakdown = {
    recallPenalty: 0,
    complaintPenalty: 0,
    criticalIssuePenalty: 0,
    mileageProximityPenalty: 0,
  }

  // NHTSA recall penalty (diminishing returns after 3 recalls)
  breakdown.recallPenalty = input.nhtsaRecallCount <= 3
    ? input.nhtsaRecallCount * 5
    : 15 + Math.log(input.nhtsaRecallCount - 2) * 3
  totalPenalty += breakdown.recallPenalty

  // NHTSA complaint penalty (disabled - unfairly penalizes best-selling vehicles)
  // const normalizedComplaints = (input.nhtsaComplaintCount / Math.max(input.estimatedSalesVolume, 1)) * 10000
  // breakdown.complaintPenalty = Math.min(normalizedComplaints * 2, 20)
  breakdown.complaintPenalty = 0
  // totalPenalty += breakdown.complaintPenalty

  // Weighted issue penalty - factors in severity, confidence, mileage onset, repair cost, AND component type
  // Severity weights (5-tier system):
  //   1 (Low): 0.8x - Minor repairs, no cascading damage
  //   2 (Moderate): 2x - Should be addressed, may cause secondary damage
  //   3 (High): 4x - Significant repair, safety concern if deferred
  //   4 (Severe): 7x - Major repair, vehicle may become undriveable
  //   5 (Extreme): 10x - Catastrophic, often totals the vehicle
  // Mileage onset multipliers (when issue typically occurs):
  //   0-30k miles: 1.8x (very early failure - unacceptable)
  //   30k-60k miles: 1.5x (early failure - concerning)
  //   60k-100k miles: 1.2x (moderate mileage - somewhat concerning)
  //   100k-150k miles: 0.8x (high mileage - more acceptable)
  //   150k+ miles: 0.5x (very high mileage - expected wear and tear)
  // Repair cost multipliers (individual issue cost):
  //   Under $500: 0.3x (minor maintenance)
  //   $500-$1000: 0.5x (small repair)
  //   $1000-$2000: 0.8x (moderate repair)
  //   $2000-$4000: 1.0x (significant repair)
  //   $4000-$8000: 1.3x (major repair)
  //   $8000+: 1.6x (catastrophic repair)
  // Component multipliers:
  //   Transmission/Gearbox: 1.4x (expensive, critical component)
  const severityWeights: Record<number, number> = {
    1: 0.8,  // Low
    2: 2,    // Moderate
    3: 4,    // High
    4: 7,    // Severe
    5: 10    // Extreme
  }

  const issuePenalty = input.criticalIssues.reduce((sum, issue) => {
    const severityWeight = severityWeights[issue.severity] || 1

    // Mileage onset multiplier - penalize early failures heavily
    // 0-30k miles: 1.8x (very early failure - unacceptable)
    // 30k-60k miles: 1.5x (early failure - concerning)
    // 60k-100k miles: 1.2x (moderate mileage - somewhat concerning)
    // 100k-150k miles: 0.8x (high mileage - more acceptable)
    // 150k+ miles: 0.5x (very high mileage - expected wear)
    let mileageOnsetMultiplier = 1.0
    if (issue.mileageOnsetLow) {
      const onsetMileage = issue.mileageOnsetLow
      if (onsetMileage < 30000) {
        mileageOnsetMultiplier = 1.8
      } else if (onsetMileage < 60000) {
        mileageOnsetMultiplier = 1.5
      } else if (onsetMileage < 100000) {
        mileageOnsetMultiplier = 1.2
      } else if (onsetMileage < 150000) {
        mileageOnsetMultiplier = 0.8
      } else {
        mileageOnsetMultiplier = 0.5
      }
    }

    // Repair cost multiplier - cheap issues get much less weight
    // Under $500: 0.3x (minor maintenance)
    // $500-$1000: 0.5x (small repair)
    // $1000-$2000: 0.8x (moderate repair)
    // $2000-$4000: 1.0x (significant repair)
    // $4000-$8000: 1.3x (major repair)
    // $8000+: 1.6x (catastrophic repair)
    let repairCostMultiplier = 1.0
    const repairCost = issue.repairCostLowUsd || 0
    if (repairCost < 500) {
      repairCostMultiplier = 0.3
    } else if (repairCost < 1000) {
      repairCostMultiplier = 0.5
    } else if (repairCost < 2000) {
      repairCostMultiplier = 0.8
    } else if (repairCost < 4000) {
      repairCostMultiplier = 1.0
    } else if (repairCost < 8000) {
      repairCostMultiplier = 1.3
    } else {
      repairCostMultiplier = 1.6
    }

    // Component-specific multiplier - transmission issues get extra weight
    // Transmissions are expensive to replace and critical to vehicle operation
    let componentMultiplier = 1.0
    if (issue.component) {
      const component = issue.component.toUpperCase()
      if (component.includes('TRANSMISSION') || component.includes('GEARBOX')) {
        componentMultiplier = 1.4  // 40% additional penalty for transmission issues
      }
    }

    return sum + (issue.confidence * severityWeight * mileageOnsetMultiplier * repairCostMultiplier * componentMultiplier)
  }, 0)
  breakdown.criticalIssuePenalty = issuePenalty
  totalPenalty += breakdown.criticalIssuePenalty

  // Mileage proximity penalty - issues approaching or just passed get additional penalty
  // This is separate from onset - it looks at whether you're approaching a known failure point
  const mileageProximityPenalty = input.criticalIssues
    .filter(issue => issue.mileageOnsetLow && issue.mileageOnsetLow > 0)
    .reduce((sum, issue) => {
      if (!issue.mileageOnsetLow) return sum

      // Within 20k miles of the failure point? Add small proximity penalty
      const distance = Math.abs(input.currentMileage - issue.mileageOnsetLow)
      if (distance < 20000) {
        const proximityFactor = (20000 - distance) / 20000 // 1.0 at failure point, 0.0 at 20k away
        return sum + (proximityFactor * issue.severity * 1.5)
      }
      return sum
    }, 0)
  breakdown.mileageProximityPenalty = mileageProximityPenalty
  totalPenalty += breakdown.mileageProximityPenalty

  // Calculate average repair cost adjustment
  // Lower average costs reduce penalty, higher costs increase it
  const totalRepairCost = input.criticalIssues.reduce((sum, issue) => {
    return sum + (issue.repairCostLowUsd || 0)
  }, 0)
  const avgRepairCost = input.criticalIssues.length > 0
    ? totalRepairCost / input.criticalIssues.length
    : 0

  // Cost multiplier: rewards low-cost issues, penalizes high-cost issues
  // <$800: 0.85x, $800-$1500: 0.9-1.0x, $1500-$2500: 1.0-1.1x, >$2500: 1.1-1.2x
  let costMultiplier = 1.0
  if (avgRepairCost < 800) {
    costMultiplier = 0.85
  } else if (avgRepairCost < 1500) {
    costMultiplier = 0.85 + ((avgRepairCost - 800) / 700) * 0.15 // 0.85 to 1.0
  } else if (avgRepairCost < 2500) {
    costMultiplier = 1.0 + ((avgRepairCost - 1500) / 1000) * 0.1 // 1.0 to 1.1
  } else {
    costMultiplier = Math.min(1.2, 1.1 + ((avgRepairCost - 2500) / 2500) * 0.1) // 1.1 to 1.2
  }

  const adjustedPenalty = totalPenalty * costMultiplier
  const score = Math.round(Math.max(0, Math.min(100, 100 - adjustedPenalty)))
  const grade = scoreToGrade(score)

  // Estimate 5-year repair costs
  const baseCost = input.criticalIssues.reduce((sum, issue) => {
    return sum + (issue.repairCostLowUsd || 0)
  }, 0)
  const maxCost = input.criticalIssues.reduce((sum, issue) => {
    return sum + (issue.repairCostHighUsd || issue.repairCostLowUsd || 0)
  }, 0)

  return {
    score,
    grade,
    est5yrCostLow: Math.round(baseCost * 0.5),
    est5yrCostHigh: Math.round(maxCost * 1.2),
    breakdown,
  }
}
