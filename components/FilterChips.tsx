'use client'

const budgetOptions = [
  { value: 'all', label: 'All' },
  { value: 'under-15k', label: 'Under $15k' },
  { value: '15k-25k', label: '$15-25k' },
  { value: '25k-35k', label: '$25-35k' },
  { value: 'over-35k', label: '$35k+' },
]

const categoryOptions = [
  { value: 'all', label: 'All' },
  { value: 'sedan', label: 'Sedan' },
  { value: 'suv', label: 'SUV' },
  { value: 'truck', label: 'Truck' },
  { value: 'performance', label: 'Performance' },
  { value: 'luxury', label: 'Luxury' },
  { value: 'ev', label: 'EV' },
]

const sortOptions = [
  { value: 'score-desc', label: 'Best Score (A → F)' },
  { value: 'score-asc', label: 'Worst Score (F → A)' },
  { value: 'cost-asc', label: 'Lowest 5yr Cost' },
  { value: 'price-asc', label: 'Lowest Price' },
]

interface FilterChipsProps {
  budgetValue: string
  categoryValue: string
  sortValue: string
  onBudgetChange: (val: string) => void
  onCategoryChange: (val: string) => void
  onSortChange: (val: string) => void
}

export function FilterChips({
  budgetValue,
  categoryValue,
  sortValue,
  onBudgetChange,
  onCategoryChange,
  onSortChange,
}: FilterChipsProps) {
  return (
    <div className="space-y-4">
      {/* Budget Filters */}
      <div>
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
          Budget
        </label>
        <div className="space-y-1.5">
          {budgetOptions.map(option => (
            <button
              key={option.value}
              onClick={() => onBudgetChange(option.value)}
              className={`w-full px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-left ${
                budgetValue === option.value
                  ? 'bg-black text-white border-2 border-black'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-300'
              }`}
              style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filters */}
      <div>
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
          Category
        </label>
        <div className="space-y-1.5">
          {categoryOptions.map(option => (
            <button
              key={option.value}
              onClick={() => onCategoryChange(option.value)}
              className={`w-full px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-left ${
                categoryValue === option.value
                  ? 'bg-[#3B82F6] text-white border-2 border-black'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-300'
              }`}
              style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sort Dropdown */}
      <div>
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
          Sort By
        </label>
        <select
          value={sortValue}
          onChange={e => onSortChange(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border-2 border-gray-300 bg-white text-gray-900 text-xs font-bold focus:outline-none focus:border-black transition-all"
          style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}
        >
          {sortOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
