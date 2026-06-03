'use client'

import { useState } from 'react'

interface PowerGraphProps {
  score: number // 0-100
  grade: string
  issueBreakdown: {
    totalIssues: number
    criticalCount: number
    commonCount: number
    avgRepairCost: number
  }
}

interface TooltipProps {
  text: string
  children: React.ReactNode
}

function Tooltip({ text, children }: TooltipProps) {
  const [show, setShow] = useState(false)

  return (
    <div className="relative inline-flex items-center">
      <div
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className="cursor-help"
      >
        {children}
      </div>
      {show && (
        <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 z-50 w-64 px-3 py-2 bg-black text-white text-xs rounded-lg shadow-lg pointer-events-none">
          {text}
          <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-black" />
        </div>
      )}
    </div>
  )
}

export function PowerGraph({ score, grade, issueBreakdown }: PowerGraphProps) {
  // Determine colors based on grade
  const gradeColors = {
    'A': { primary: '#10b981', light: '#d1fae5', ring: '#059669' },
    'B': { primary: '#3b82f6', light: '#dbeafe', ring: '#2563eb' },
    'C': { primary: '#f59e0b', light: '#fef3c7', ring: '#d97706' },
    'D': { primary: '#ef4444', light: '#fee2e2', ring: '#dc2626' },
    'F': { primary: '#991b1b', light: '#fecaca', ring: '#7f1d1d' },
  }

  const colors = gradeColors[grade as keyof typeof gradeColors] || gradeColors['C']

  // Calculate circle for score gauge
  const radius = 70
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="bg-white border border-border rounded-lg p-8 shadow-soft">
      <div className="mb-6">
        <h3 className="font-display text-2xl text-black mb-2">Reliability Score</h3>
        <p className="text-sm text-black/60 font-light">
          Overall assessment based on known issues and repair costs
        </p>
      </div>

      {/* Circular Score Gauge */}
      <div className="flex flex-col items-center mb-8">
        <div className="relative w-48 h-48">
          <svg className="transform -rotate-90 w-48 h-48">
            {/* Background circle */}
            <circle
              cx="96"
              cy="96"
              r={radius}
              stroke="#f3f4f6"
              strokeWidth="12"
              fill="none"
            />
            {/* Score circle */}
            <circle
              cx="96"
              cy="96"
              r={radius}
              stroke={colors.primary}
              strokeWidth="12"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="font-display text-6xl text-black leading-none">{score}</div>
            <div className="text-sm text-black/40 font-mono uppercase tracking-wider mt-1">
              Grade {grade}
            </div>
          </div>
        </div>
      </div>

      {/* Issue Breakdown */}
      <div className="space-y-4">
        <h4 className="font-mono text-[10px] uppercase tracking-widest text-black/40 mb-4">
          What Affects This Score
        </h4>

        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-black/70 font-light">Total Known Issues</span>
                <Tooltip text="All documented issues for this vehicle, including rare and common problems. More issues = lower score.">
                  <svg className="w-3.5 h-3.5 text-black/30" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </Tooltip>
              </div>
              <span className="text-sm font-semibold text-black">{issueBreakdown.totalIssues}</span>
            </div>
            <div className="h-1.5 bg-black/5 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-400 to-blue-600"
                style={{ width: `${Math.min(100, issueBreakdown.totalIssues * 10)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-black/70 font-light">Critical Severity Issues</span>
                <Tooltip text="Critical severity issues (High/Severe/Extreme ratings). Includes major failures, expensive repairs, or catastrophic problems that heavily impact the score.">
                  <svg className="w-3.5 h-3.5 text-black/30" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </Tooltip>
              </div>
              <span className="text-sm font-semibold text-black">{issueBreakdown.criticalCount}</span>
            </div>
            <div className="h-1.5 bg-black/5 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-red-400 to-red-600"
                style={{ width: `${Math.min(100, issueBreakdown.criticalCount * 20)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-black/70 font-light">Common/Frequent Issues</span>
                <Tooltip text="Problems that occur frequently across many vehicles of this model. Cars with zero common issues get a significant score boost. This is heavily weighted.">
                  <svg className="w-3.5 h-3.5 text-black/30" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </Tooltip>
              </div>
              <span className="text-sm font-semibold text-black">{issueBreakdown.commonCount}</span>
            </div>
            <div className="h-1.5 bg-black/5 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-400 to-orange-600"
                style={{ width: `${Math.min(100, issueBreakdown.commonCount * 25)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-black/70 font-light">Avg Repair Cost</span>
                <Tooltip text="Average cost to fix known issues on this vehicle. Lower repair costs result in a higher reliability score.">
                  <svg className="w-3.5 h-3.5 text-black/30" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </Tooltip>
              </div>
              <span className="text-sm font-semibold text-black">
                ${issueBreakdown.avgRepairCost.toLocaleString()}
              </span>
            </div>
            <div className="h-1.5 bg-black/5 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-400 to-purple-600"
                style={{ width: `${Math.min(100, (issueBreakdown.avgRepairCost / 50))}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
