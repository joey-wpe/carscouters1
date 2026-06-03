'use client'

import { useMemo, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { FilterChips } from '@/components/FilterChips'
import { VehicleSelector } from '@/components/VehicleSelector'
import { RankingCard } from '@/components/RankingCard'
import type { RankedVehicle, BudgetFilter, CategoryFilter, SortOption } from '@/lib/rankings'
import type { VehicleFilterOptions } from '@/lib/vehicle-filters'

interface RankingsClientProps {
  vehicles: RankedVehicle[]
  initialSearch?: string
  filterOptions: VehicleFilterOptions
}

const ITEMS_PER_PAGE = 50

const categories = [
  { id: 'sedan', label: 'Sedans' },
  { id: 'suv', label: 'SUVs' },
  { id: 'truck', label: 'Trucks' },
  { id: 'performance', label: 'Performance' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'ev', label: 'Electric' },
]

export function RankingsClient({ vehicles, initialSearch = '', filterOptions }: RankingsClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  // Read filter state from URL
  const budget = (searchParams.get('budget') as BudgetFilter) || 'all'
  const category = (searchParams.get('category') as CategoryFilter) || 'all'
  const sort = (searchParams.get('sort') as SortOption) || 'score-desc'
  const searchQuery = searchParams.get('search') || initialSearch
  const make = searchParams.get('make') || ''
  const model = searchParams.get('model') || ''
  const yearStart = searchParams.get('yearStart') || ''
  const yearEnd = searchParams.get('yearEnd') || ''
  const currentPage = parseInt(searchParams.get('page') || '1')

  // Check if any filters are active
  const hasActiveFilters = budget !== 'all' || category !== 'all' || sort !== 'score-desc' ||
                          searchQuery.trim() !== '' || make || model || yearStart || yearEnd

  // Helper to update URL with new params
  const updateParams = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())

    // Reset to page 1 when filters change (except when changing page itself)
    if (key !== 'page') {
      params.delete('page')
    }

    // Special case: clear all vehicle filters
    if (key === 'clearVehicle') {
      params.delete('make')
      params.delete('model')
      params.delete('yearStart')
      params.delete('yearEnd')
    }
    // Cascade: changing make clears model, yearStart, yearEnd
    else if (key === 'cascadeMake') {
      if (value === '') {
        params.delete('make')
        params.delete('model')
        params.delete('yearStart')
        params.delete('yearEnd')
      } else {
        params.set('make', value)
        params.delete('model')
        params.delete('yearStart')
        params.delete('yearEnd')
      }
    }
    // Cascade: changing model clears yearStart, yearEnd
    else if (key === 'cascadeModel') {
      if (value === '') {
        params.delete('model')
        params.delete('yearStart')
        params.delete('yearEnd')
      } else {
        params.set('model', value)
        params.delete('yearStart')
        params.delete('yearEnd')
      }
    }
    // Cascade: changing yearStart clears yearEnd
    else if (key === 'cascadeYearStart') {
      if (value === '') {
        params.delete('yearStart')
        params.delete('yearEnd')
      } else {
        params.set('yearStart', value)
        params.delete('yearEnd')
      }
    }
    // Regular parameter update
    else if (value === 'all' || value === 'score-desc' || value === '') {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    router.push(`/rankings?${params.toString()}`)
  }

  const filteredVehicles = useMemo(() => {
    let filtered = [...vehicles]

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(vehicle => {
        const name = vehicle.name.toLowerCase()
        return name.includes(query)
      })
    }

    // Apply make/model/year filters
    if (make || model || yearStart || yearEnd) {
      filtered = filtered.filter(vehicle => {
        // Filter by make
        if (make && vehicle.make !== make) return false

        // Filter by model
        if (model && vehicle.model !== model) return false

        // Filter by year start
        if (yearStart) {
          const filterYearStart = parseInt(yearStart)
          if (vehicle.yearStart !== filterYearStart) return false
        }

        // Filter by year end
        if (yearEnd) {
          const filterYearEnd = parseInt(yearEnd)
          if (vehicle.yearEnd !== filterYearEnd) return false
        }

        return true
      })
    }

    // Apply budget filter
    if (budget !== 'all') {
      filtered = filtered.filter(vehicle => {
        if (!vehicle.typicalUsedPriceUsd) return false
        const price = vehicle.typicalUsedPriceUsd

        switch (budget) {
          case 'under-15k':
            return price < 15000
          case '15k-25k':
            return price >= 15000 && price < 25000
          case '25k-35k':
            return price >= 25000 && price < 35000
          case 'over-35k':
            return price >= 35000
          default:
            return true
        }
      })
    }

    // Apply category filter
    if (category !== 'all') {
      filtered = filtered.filter(vehicle =>
        vehicle.categories.includes(category)
      )
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sort) {
        case 'score-desc':
          return b.criticsScore - a.criticsScore
        case 'score-asc':
          return a.criticsScore - b.criticsScore
        case 'cost-asc':
          return a.est5yrCostLow - b.est5yrCostLow
        case 'price-asc':
          return a.typicalUsedPriceUsd - b.typicalUsedPriceUsd
        default:
          return b.criticsScore - a.criticsScore
      }
    })

    return filtered
  }, [vehicles, budget, category, sort, searchQuery, make, model, yearStart, yearEnd])

  // Top 3 per category (for default view)
  const categorizedVehicles = useMemo(() => {
    const result: Record<string, { vehicle: RankedVehicle & { userRating: number }; rank: number }[]> = {}

    categories.forEach(({ id }) => {
      const categoryVehicles = vehicles.filter(v => v.categories.includes(id))
      const sorted = categoryVehicles.sort((a, b) => b.criticsScore - a.criticsScore)
      const top3 = sorted.slice(0, 3)

      result[id] = top3.map((vehicle, index) => ({
        vehicle: {
          ...vehicle,
          userRating: 4.5,
        },
        rank: index + 1,
      }))
    })

    return result
  }, [vehicles])

  // Pagination
  const totalPages = Math.ceil(filteredVehicles.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const paginatedVehicles = filteredVehicles.slice(startIndex, endIndex)

  // Ensure current page is valid
  const validPage = Math.max(1, Math.min(currentPage, totalPages || 1))
  if (currentPage !== validPage && filteredVehicles.length > 0) {
    updateParams('page', validPage.toString())
  }

  // Scroll to top when page changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [currentPage])

  const pageTitle = useMemo(() => {
    if (searchQuery.trim()) {
      return `Search: "${searchQuery}"`
    }

    const parts = []
    if (category !== 'all') {
      const categoryLabels: Record<string, string> = {
        sedan: 'Sedans',
        suv: 'SUVs',
        truck: 'Trucks',
        performance: 'Performance Cars',
        luxury: 'Luxury Vehicles',
        ev: 'Electric Vehicles',
      }
      parts.push(categoryLabels[category] || category)
    }
    if (budget !== 'all') {
      const budgetLabels = {
        'under-15k': 'Under $15k',
        '15k-25k': '$15-25k',
        '25k-35k': '$25-35k',
        'over-35k': '$35k+',
      }
      parts.push(budgetLabels[budget])
    }
    return parts.length > 0 ? parts.join(' · ') : 'All Vehicles'
  }, [budget, category, searchQuery])

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Sidebar - Filters */}
      <aside className="w-full lg:w-64 flex-shrink-0">
        <div className="lg:sticky lg:top-28 space-y-4">
          {/* Search */}
          <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
              Search
            </h3>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={e => updateParams('search', e.target.value)}
                placeholder="Make, model, year..."
                className="w-full px-3 py-2 pl-9 border-2 border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black transition-all"
              />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            {searchQuery.trim() && (
              <button
                onClick={() => updateParams('search', '')}
                className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-bold transition-colors"
              >
                Clear search
              </button>
            )}
          </div>

          {/* Vehicle Selector */}
          <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
            <VehicleSelector
              initialMake={make}
              initialModel={model}
              initialYearStart={yearStart}
              initialYearEnd={yearEnd}
              onFilterChange={updateParams}
              filterOptions={filterOptions}
            />
          </div>

          {/* Filters */}
          <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
            <FilterChips
              budgetValue={budget}
              categoryValue={category}
              sortValue={sort}
              onBudgetChange={val => updateParams('budget', val)}
              onCategoryChange={val => updateParams('category', val)}
              onSortChange={val => updateParams('sort', val)}
            />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {hasActiveFilters ? (
          // Filtered view with pagination
          <>
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                {pageTitle}
              </h2>
              <span className="text-xs text-gray-500 font-medium">
                {filteredVehicles.length} {filteredVehicles.length === 1 ? 'result' : 'results'}
                {totalPages > 1 && ` • Page ${currentPage} of ${totalPages}`}
              </span>
            </div>

            {filteredVehicles.length === 0 ? (
              <div className="bg-white border-2 border-gray-200 rounded-xl p-16 text-center">
                <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p className="text-lg font-bold text-gray-900 mb-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                  No vehicles match your filters
                </p>
                <p className="text-sm text-gray-600">
                  Try adjusting your search or filter criteria.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {paginatedVehicles.map((vehicle, index) => (
                    <RankingCard
                      key={vehicle.id}
                      vehicle={{
                        ...vehicle,
                        userRating: 4.5,
                      }}
                      rank={startIndex + index + 1}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <button
                      onClick={() => updateParams('page', (currentPage - 1).toString())}
                      disabled={currentPage === 1}
                      className="px-4 py-2 bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg font-bold text-sm transition-all"
                      style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}
                    >
                      Previous
                    </button>

                    <div className="flex gap-2">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                        const showPage =
                          page === 1 ||
                          page === totalPages ||
                          (page >= currentPage - 1 && page <= currentPage + 1)

                        const showEllipsisBefore = page === currentPage - 2 && currentPage > 3
                        const showEllipsisAfter = page === currentPage + 2 && currentPage < totalPages - 2

                        if (showEllipsisBefore || showEllipsisAfter) {
                          return (
                            <span key={page} className="px-3 py-2 text-gray-400 font-bold">
                              ...
                            </span>
                          )
                        }

                        if (!showPage) return null

                        return (
                          <button
                            key={page}
                            onClick={() => updateParams('page', page.toString())}
                            className={`min-w-[44px] px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                              page === currentPage
                                ? 'bg-black text-white border-2 border-black'
                                : 'bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                            style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}
                          >
                            {page}
                          </button>
                        )
                      })}
                    </div>

                    <button
                      onClick={() => updateParams('page', (currentPage + 1).toString())}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg font-bold text-sm transition-all"
                      style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          // Default view - Top 3 per category
          <div className="space-y-12">
            {categories.map(({ id, label }) => {
              const categoryVehicles = categorizedVehicles[id]

              if (categoryVehicles.length === 0) return null

              return (
                <div key={id}>
                  <div className="mb-4">
                    <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                      Top {label}
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {categoryVehicles.map(({ vehicle, rank }) => (
                      <RankingCard
                        key={vehicle.id}
                        vehicle={vehicle}
                        rank={rank}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

