'use client'

interface UserScoreCardProps {
  rating: number // 0-5
  totalReviews: number
}

export function UserScoreCard({ rating, totalReviews }: UserScoreCardProps) {
  const percentage = (rating / 5) * 100

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-card hover:shadow-card-hover transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-1">
            User Score
          </h3>
          <p className="text-xs text-gray-600">
            Based on {totalReviews.toLocaleString()} reviews
          </p>
        </div>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <svg
              key={star}
              className={`w-5 h-5 ${
                star <= Math.round(rating)
                  ? 'text-rating-gold'
                  : 'text-rating-gray'
              }`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
      </div>

      <div className="flex items-end gap-3 mb-4">
        <div className="text-5xl font-bold text-gray-900">
          {rating.toFixed(1)}
        </div>
        <div className="pb-2 text-lg text-gray-600 font-medium">
          / 5.0
        </div>
      </div>

      {/* Rating bar */}
      <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-rating-gold to-primary-blue rounded-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Rating distribution */}
      <div className="mt-4 space-y-2">
        {[5, 4, 3, 2, 1].map((stars) => {
          // Dummy distribution for now
          const count = stars === 5 ? 65 : stars === 4 ? 20 : stars === 3 ? 10 : stars === 2 ? 3 : 2
          const percent = (count / 100) * 100

          return (
            <div key={stars} className="flex items-center gap-2 text-xs">
              <div className="w-6 text-gray-600 font-medium">{stars}★</div>
              <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rating-gold rounded-full"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <div className="w-10 text-gray-600 text-right">{count}%</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
