import { type Grade } from '@/lib/scoring'

interface GradeBadgeProps {
  grade: Grade
  score?: number
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const gradeConfig = {
  A: {
    color: 'text-grade-a',
    bg: 'bg-grade-a-light',
    border: 'border-grade-a/30',
  },
  B: {
    color: 'text-grade-b',
    bg: 'bg-grade-b-light',
    border: 'border-grade-b/30',
  },
  C: {
    color: 'text-grade-c',
    bg: 'bg-grade-c-light',
    border: 'border-grade-c/30',
  },
  D: {
    color: 'text-grade-d',
    bg: 'bg-grade-d-light',
    border: 'border-grade-d/30',
  },
  F: {
    color: 'text-grade-f',
    bg: 'bg-grade-f-light',
    border: 'border-grade-f/30',
  },
}

export function GradeBadge({ grade, score, size = 'md', className }: GradeBadgeProps) {
  const config = gradeConfig[grade]

  const sizeClasses = {
    sm: 'w-10 h-10 text-lg',
    md: 'w-16 h-16 text-3xl',
    lg: 'w-24 h-24 text-5xl',
  }

  return (
    <div className={`flex flex-col items-center gap-2 ${className || ''}`}>
      <div
        className={`rounded-lg flex items-center justify-center font-bold border-2 ${sizeClasses[size]} ${config.bg} ${config.border} ${config.color} shadow-sm`}
      >
        {grade}
      </div>
      {score !== undefined && size !== 'sm' && (
        <div className="text-center">
          <div className="text-[9px] text-gray-600 font-semibold uppercase tracking-wide mb-0.5">Score</div>
          <div className="text-base font-bold text-gray-900">{score}/100</div>
        </div>
      )}
    </div>
  )
}
