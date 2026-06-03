import { getRankedVehicles } from '@/lib/rankings'
import { getVehicleFilterOptions } from '@/lib/vehicle-filters'
import { RankingsClient } from './RankingsClient'

export const metadata = {
  title: 'Vehicle Rankings by Expert Reviews | CarScouters',
  description: 'Top-rated vehicles in each category. Rankings based on aggregated expert reviews from 21+ automotive outlets.',
  keywords: 'used car rankings, expert reviews, best used cars, vehicle ratings, car buying guide',
  openGraph: {
    title: 'Vehicle Rankings by Expert Reviews | CarScouters',
    description: 'Top-rated vehicles in each category based on expert reviews.',
    url: 'https://carscouters.com/rankings',
  },
}

export default async function RankingsPage({
  searchParams,
}: {
  searchParams: {
    search?: string
    budget?: string
    category?: string
    sort?: string
    make?: string
    model?: string
    yearStart?: string
    yearEnd?: string
    page?: string
  }
}) {
  const vehicles = await getRankedVehicles()
  const filterOptions = await getVehicleFilterOptions()
  const searchQuery = searchParams.search || ''

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="bg-white border-b-2 border-gray-200">
        <div className="max-w-[1280px] mx-auto px-6 py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
            Vehicle Rankings
          </h1>
          <p className="text-sm text-gray-600">
            Top 3 vehicles in each category, ranked by expert review scores
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[1280px] mx-auto px-6 py-6">
        <RankingsClient vehicles={vehicles} initialSearch={searchQuery} filterOptions={filterOptions} />
      </div>
    </div>
  )
}
