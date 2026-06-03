'use client'

import { useAddToComparison } from './ComparisonFlyout'

interface AddToCompareButtonProps {
  slug: string
  name: string
}

export function AddToCompareButton({ slug, name }: AddToCompareButtonProps) {
  const { addToComparison } = useAddToComparison()

  return (
    <button
      onClick={() => {
        const success = addToComparison({ slug, name })
        if (success) {
          // Optional: show a toast notification
        }
      }}
      className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
      Add to Compare
    </button>
  )
}
