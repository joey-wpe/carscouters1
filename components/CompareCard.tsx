'use client'

import Image from 'next/image'

interface Vehicle {
  slug: string
  name: string
  engine: string | null
  score: number
  grade: string
  userRating: number
  maintenanceCost: number
  issueCount: number
  imageUrl?: string | null
}

interface CompareCardProps {
  vehicle: Vehicle
  onRemove: () => void
}

export function CompareCard({ vehicle, onRemove }: CompareCardProps) {
  const gradeConfig = {
    'A': { bg: 'bg-grade-a', text: 'text-grade-a', light: 'bg-grade-a-light' },
    'B': { bg: 'bg-grade-b', text: 'text-grade-b', light: 'bg-grade-b-light' },
    'C': { bg: 'bg-grade-c', text: 'text-grade-c', light: 'bg-grade-c-light' },
    'D': { bg: 'bg-grade-d', text: 'text-grade-d', light: 'bg-grade-d-light' },
    'F': { bg: 'bg-grade-f', text: 'text-grade-f', light: 'bg-grade-f-light' },
  }
  const config = gradeConfig[vehicle.grade as keyof typeof gradeConfig]

  return (
    <div className="relative bg-white border border-gray-200 rounded-lg overflow-hidden shadow-card hover:shadow-card-hover transition-shadow flex flex-col h-full">
      {/* Remove button */}
      <button
        onClick={onRemove}
        className="absolute top-2 right-2 z-10 w-6 h-6 bg-gray-900 text-white rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors"
        aria-label="Remove vehicle"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Vehicle Image */}
      <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-200 to-gray-300 flex-shrink-0">
        {vehicle.imageUrl ? (
          <Image
            src={vehicle.imageUrl}
            alt={vehicle.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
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
        <div className="space-y-4 flex-grow">
          {/* Name */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 leading-tight mb-1">
              {vehicle.name}
            </h3>
            {vehicle.engine && (
              <p className="text-xs text-gray-600">
                {vehicle.engine}
              </p>
            )}
          </div>

          {/* Description */}
          <p className="text-xs text-gray-700 leading-relaxed line-clamp-3">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
          </p>

          {/* Metrics */}
          <div className="space-y-3 pt-3 border-t border-gray-200">
            {/* Reliability Score */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600 font-medium">Reliability</span>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 px-2 py-1 ${config.light} ${config.text} rounded font-semibold text-xs`}>
                  {vehicle.grade}
                </span>
                <span className="text-sm font-bold text-gray-900">{vehicle.score}/100</span>
              </div>
            </div>

            {/* User Score */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600 font-medium">User Score</span>
              <div className="flex items-center gap-1">
                <span className="text-sm font-bold text-gray-900">{vehicle.userRating.toFixed(1)}</span>
                <svg className="w-4 h-4 text-rating-gold" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
            </div>

            {/* Maintenance Cost */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600 font-medium">Maintenance/yr</span>
              <span className="text-sm font-bold text-gray-900">${vehicle.maintenanceCost.toLocaleString()}</span>
            </div>

            {/* Issues */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600 font-medium">Known Issues</span>
              <span className="text-sm font-bold text-gray-900">{vehicle.issueCount}</span>
            </div>
          </div>
        </div>

        {/* View Details Link */}
        <a
          href={`/vehicles/${vehicle.slug}`}
          className="block w-full text-center py-2 px-4 bg-primary-blue hover:bg-primary-blue/90 text-white text-sm font-medium rounded-lg transition-colors mt-4"
        >
          View Full Details
        </a>
      </div>
    </div>
  )
}
