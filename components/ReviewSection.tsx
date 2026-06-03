'use client'

import { useState } from 'react'

interface Review {
  id: string
  userName: string
  rating: number
  date: string
  title: string
  content: string
  verified: boolean
}

// Dummy data for now
const dummyReviews: Review[] = [
  {
    id: '1',
    userName: 'Michael T.',
    rating: 5,
    date: '2024-03-15',
    title: 'Extremely reliable, zero issues after 3 years',
    content: 'Bought mine used with 45k miles, now at 82k. Only regular maintenance needed. Best car I\'ve owned in terms of reliability.',
    verified: true,
  },
  {
    id: '2',
    userName: 'Sarah K.',
    rating: 4,
    date: '2024-02-28',
    title: 'Great car, minor issues',
    content: 'Overall very happy with the purchase. Had to replace the water pump around 60k miles but other than that it\'s been solid.',
    verified: true,
  },
  {
    id: '3',
    userName: 'James R.',
    rating: 5,
    date: '2024-01-10',
    title: 'No regrets',
    content: 'Coming up on 100k miles and this thing runs like new. Regular oil changes and it just keeps going.',
    verified: false,
  },
]

function StarRating({ rating, size = 'md' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-3.5 h-3.5',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  }

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(star => (
        <svg
          key={star}
          className={`${sizeClasses[size]} ${
            star <= rating ? 'text-yellow-500' : 'text-gray-300'
          }`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

function StarInput({ value, onChange }: { value: number; onChange: (rating: number) => void }) {
  const [hover, setHover] = useState(0)

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(star)}
          className="focus:outline-none transition-transform hover:scale-110"
        >
          <svg
            className={`w-8 h-8 ${
              star <= (hover || value) ? 'text-yellow-500' : 'text-gray-300'
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
    </div>
  )
}

export function ReviewSection() {
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [newReview, setNewReview] = useState({
    rating: 0,
    title: '',
    content: '',
  })

  const averageRating = 4.5
  const totalReviews: number = 127

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Submit review to backend
    console.log('Review submitted:', newReview)
    setShowReviewForm(false)
    setNewReview({ rating: 0, title: '', content: '' })
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-card">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">What Owners Are Saying</h3>
            <p className="text-sm text-gray-600">
              {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
            </p>
          </div>
          <button
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="bg-primary-blue hover:bg-primary-blue/90 text-white font-semibold px-6 py-3 rounded-lg transition-all shadow-sm"
          >
            {showReviewForm ? 'Cancel' : 'Write a Review'}
          </button>
        </div>
      </div>

      {/* Review Form */}
      {showReviewForm && (
        <form onSubmit={handleSubmit} className="mb-8 p-6 bg-gray-50 border border-gray-200 rounded-xl">
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Your Rating
              </label>
              <StarInput
                value={newReview.rating}
                onChange={rating => setNewReview({ ...newReview, rating })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Review Title
              </label>
              <input
                type="text"
                value={newReview.title}
                onChange={e => setNewReview({ ...newReview, title: e.target.value })}
                placeholder="Summarize your experience"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-transparent transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Your Review
              </label>
              <textarea
                value={newReview.content}
                onChange={e => setNewReview({ ...newReview, content: e.target.value })}
                placeholder="Share your ownership experience, maintenance costs, reliability issues, etc."
                rows={5}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-transparent transition-all resize-none"
                required
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={newReview.rating === 0}
                className="bg-primary-blue hover:bg-primary-blue/90 text-white font-semibold px-6 py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                Submit Review
              </button>
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 font-semibold px-6 py-3 rounded-lg transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Reviews List */}
      <div className="space-y-6">
        {dummyReviews.map(review => (
          <div
            key={review.id}
            className="pb-6 border-b border-gray-200 last:border-b-0 last:pb-0"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold text-gray-900">{review.userName}</span>
                  {review.verified && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 border border-green-200 rounded-lg text-xs font-semibold text-green-700">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Verified
                    </span>
                  )}
                </div>
                <StarRating rating={review.rating} size="sm" />
              </div>
              <span className="text-xs text-gray-600 whitespace-nowrap">
                {new Date(review.date).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>

            <h4 className="font-semibold text-gray-900 mb-2 text-lg">{review.title}</h4>
            <p className="text-sm text-gray-700 leading-relaxed">
              {review.content}
            </p>
          </div>
        ))}
      </div>

      {/* Load More */}
      <div className="mt-8 text-center">
        <button className="text-sm font-semibold text-primary-blue hover:text-primary-blue/80 transition-colors">
          Load More Reviews ({totalReviews - dummyReviews.length} remaining)
        </button>
      </div>
    </div>
  )
}
