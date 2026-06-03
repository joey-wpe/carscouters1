'use client'

import Image from 'next/image'
import { useAddToComparison } from './ComparisonFlyout'
import type { RankedVehicle } from '@/lib/rankings'

interface RankingCardProps {
  vehicle: RankedVehicle & {
    userRating: number
  }
  rank: number
}

export function RankingCard({ vehicle, rank }: RankingCardProps) {
  const { addToComparison } = useAddToComparison()

  return (
    <div className="relative bg-white border-2 border-gray-200 rounded-xl overflow-hidden transition-all hover:border-black flex flex-col h-full">
      {/* Rank Badge */}
      <div className="absolute top-3 left-3 z-10 w-8 h-8 bg-black text-white rounded-lg flex items-center justify-center font-bold text-sm" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
        #{rank}
      </div>

      {/* Vehicle Image */}
      <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-200 to-gray-300 flex-shrink-0">
        {vehicle.imageUrl ? (
          <Image
            src={vehicle.imageUrl}
            alt={vehicle.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-xs text-gray-500">Image placeholder</p>
            </div>
          </div>
        )}
      </div>

      {/* Vehicle Info */}
      <div className="p-4 flex flex-col flex-grow">
        <div className="space-y-3 flex-grow">
          {/* Name */}
          <div>
            <h3 className="text-base font-bold text-gray-900 leading-tight mb-1" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
              {vehicle.name}
            </h3>
            <p className="text-xs text-gray-600">
              {vehicle.spec}
            </p>
          </div>

          {/* Metrics */}
          <div className="space-y-2 pt-2 border-t-2 border-gray-200">
            {/* Critics Score */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600 font-bold">Critics Score</span>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-[#10B981] rounded-full flex items-center justify-center border-2 border-black">
                  <span className="text-xs font-bold text-white">{vehicle.criticsScore}</span>
                </div>
              </div>
            </div>

            {/* Tomatometer */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600 font-bold">Tomatometer</span>
              <div className="flex items-center gap-1.5">
                <div className="w-7 h-7 bg-[#3B82F6] rounded-full flex items-center justify-center border-2 border-black">
                  <span className="text-xs font-bold text-white">{vehicle.tomatometer}</span>
                </div>
                <span className="text-[10px] text-gray-500">%</span>
              </div>
            </div>

            {/* Review Count */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600 font-bold">Reviews</span>
              <span className="text-sm font-bold text-gray-900">{vehicle.reviewCount}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 mt-3">
          <a
            href={`/vehicles/${vehicle.slug}`}
            className="block w-full text-center bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 text-sm font-bold transition-all border-2 border-black"
            style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}
          >
            View Details
          </a>
          <button
            onClick={() => addToComparison({ slug: vehicle.slug, name: vehicle.name })}
            className="w-full border-2 border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg text-sm font-bold transition-all"
            style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}
          >
            Add to Compare
          </button>
        </div>
      </div>
    </div>
  )
}
