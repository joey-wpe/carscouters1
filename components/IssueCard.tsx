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

interface IssueCardProps {
  issue: Issue
}

const severityConfig = {
  1: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-700',
    label: 'Low',
  },
  2: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-700',
    label: 'Moderate',
  },
  3: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-700',
    label: 'High',
  },
  4: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-700',
    label: 'Severe',
  },
  5: {
    bg: 'bg-red-100',
    border: 'border-red-400',
    text: 'text-red-900',
    label: 'Extreme',
  },
}

const prevalenceConfig: Record<string, { bg: string; border: string; text: string; icon: string }> = {
  'Very Rare': {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-700',
    icon: '◆',
  },
  'Rare': {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-700',
    icon: '◆◆',
  },
  'Uncommon': {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-700',
    icon: '◆◆◆',
  },
  'Common': {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-700',
    icon: '◆◆◆◆',
  },
  'Very Common': {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-700',
    icon: '◆◆◆◆◆',
  },
}

export function IssueCard({ issue }: IssueCardProps) {
  const config = severityConfig[issue.severity as keyof typeof severityConfig] || severityConfig[1]
  const prevalence = issue.prevalenceTier ? prevalenceConfig[issue.prevalenceTier] : null

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-card-hover transition-all">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
              {issue.component}
            </span>
            <span
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${config.bg} ${config.border} ${config.text}`}
            >
              {config.label}
            </span>
            {prevalence && (
              <span
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${prevalence.bg} ${prevalence.border} ${prevalence.text}`}
                title={`${issue.prevalenceTier} occurrence rate`}
              >
                {prevalence.icon} {issue.prevalenceTier}
              </span>
            )}
          </div>
          <h3 className="text-xl font-bold text-gray-900">
            {issue.title}
          </h3>
        </div>
      </div>

      <p className="text-sm text-gray-700 leading-relaxed mb-6">{issue.description}</p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
        {issue.mileageOnsetLow && (
          <div>
            <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
              Typical Onset
            </div>
            <div className="text-sm font-semibold text-gray-900">
              {issue.mileageOnsetLow.toLocaleString()}
              {issue.mileageOnsetHigh && ` - ${issue.mileageOnsetHigh.toLocaleString()}`} mi
            </div>
          </div>
        )}

        {issue.repairCostLowUsd && (
          <div>
            <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
              Repair Cost
            </div>
            <div className="text-sm font-semibold text-gray-900">
              ${issue.repairCostLowUsd.toLocaleString()}
              {issue.repairCostHighUsd && issue.repairCostHighUsd !== issue.repairCostLowUsd
                ? ` - $${issue.repairCostHighUsd.toLocaleString()}`
                : ''}
            </div>
          </div>
        )}

        <div>
          <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
            Source
          </div>
          <div className="text-sm font-semibold text-gray-900 capitalize">
            {issue.sourceType}
          </div>
        </div>
      </div>
    </div>
  )
}
