import Link from 'next/link'
import { GradeBadge } from './GradeBadge'
import { type RankedVehicle } from '@/lib/rankings'

interface RankCardProps {
  vehicle: RankedVehicle
  rank: number
}

const severityConfig = {
  1: 'bg-grade-c',
  2: 'bg-grade-d',
  3: 'bg-grade-f',
}

export function RankCard({ vehicle, rank }: RankCardProps) {
  return (
    <Link href={`/vehicles/${vehicle.slug}`}>
      <div className="relative bg-white border border-gray-200 rounded-lg p-4 hover:shadow-card-hover hover:border-primary-blue transition-all group">
        {/* Rank Badge - smaller */}
        <div className="absolute -top-2 -left-2 w-8 h-8 bg-gray-900 text-white rounded-md flex items-center justify-center text-sm font-bold shadow-sm">
          #{rank}
        </div>

        <div className="flex items-start gap-4">
          {/* Grade Badge */}
          <div className="flex-shrink-0">
            <GradeBadge grade={vehicle.grade} score={vehicle.score} size="sm" />
          </div>

          {/* Vehicle Info */}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-primary-blue transition-colors leading-tight">
              {vehicle.name}
            </h3>
            <p className="text-xs text-gray-600 mb-3">{vehicle.spec}</p>

            {/* Category Tags - compact */}
            <div className="flex flex-wrap gap-1 mb-3">
              {vehicle.categories.slice(0, 3).map(category => (
                <span
                  key={category}
                  className="px-2 py-0.5 bg-gray-100 text-gray-700 text-[10px] font-semibold rounded uppercase tracking-wide"
                >
                  {category}
                </span>
              ))}
            </div>

            {/* Stats Grid - compact */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <div className="text-[10px] text-gray-600 font-semibold uppercase tracking-wide mb-0.5">
                  5-Yr Cost
                </div>
                <div className="text-sm font-bold text-gray-900">
                  ${(vehicle.est5yrCostLow / 1000).toFixed(1)}k - ${(vehicle.est5yrCostHigh / 1000).toFixed(1)}k
                </div>
              </div>
              <div>
                <div className="text-[10px] text-gray-600 font-semibold uppercase tracking-wide mb-0.5">
                  Avg Price
                </div>
                <div className="text-sm font-bold text-gray-900">
                  ${(vehicle.typicalUsedPriceUsd / 1000).toFixed(0)}k
                </div>
              </div>
            </div>

            {/* Top Issue - compact */}
            {vehicle.topIssue && (
              <div className="pt-3 border-t border-gray-200">
                <div className="flex items-start gap-2">
                  <div
                    className={`w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0 ${
                      severityConfig[vehicle.topIssue.severity]
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-700 font-medium line-clamp-1">
                      {vehicle.topIssue.title}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
