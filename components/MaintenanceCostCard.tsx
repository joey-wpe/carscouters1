'use client'

interface MaintenanceCostCardProps {
  oilChanges: number
  tires: number
  brakes: number
  filters: number
  other: number
  total: number
}

export function MaintenanceCostCard({
  oilChanges,
  tires,
  brakes,
  filters,
  other,
  total,
}: MaintenanceCostCardProps) {
  // Calculate percentages for visual bars
  const costBreakdown = [
    { category: 'Oil Changes', cost: oilChanges, percent: (oilChanges / total) * 100 },
    { category: 'Tires', cost: tires, percent: (tires / total) * 100 },
    { category: 'Brakes', cost: brakes, percent: (brakes / total) * 100 },
    { category: 'Filters', cost: filters, percent: (filters / total) * 100 },
    { category: 'Other', cost: other, percent: (other / total) * 100 },
  ]

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-card">
      <h3 className="text-xs font-semibold text-gray-900 uppercase tracking-wide mb-3">
        Maintenance Costs
      </h3>

      <div className="flex items-end gap-2 mb-4">
        <div className="text-4xl font-bold text-gray-900">
          ${total.toLocaleString()}
        </div>
        <div className="pb-1 text-sm text-gray-600 font-medium">
          / year
        </div>
      </div>

      {/* Cost bar */}
      <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden mb-4">
        <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary-blue to-accent-orange rounded-full" />
      </div>

      {/* Cost breakdown */}
      <div className="space-y-2">
        {costBreakdown.map((item) => (
          <div key={item.category} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 flex-1">
              <span className="text-gray-600">{item.category}</span>
              <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden max-w-[100px]">
                <div
                  className="h-full bg-primary-blue rounded-full"
                  style={{ width: `${item.percent}%` }}
                />
              </div>
            </div>
            <span className="text-gray-900 font-semibold">${item.cost}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          Estimated annual maintenance based on typical wear and scheduled service intervals
        </p>
      </div>
    </div>
  )
}
