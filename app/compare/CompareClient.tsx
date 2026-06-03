'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { CompareCard } from '@/components/CompareCard'
import { VehicleSelectorModal } from '@/components/VehicleSelectorModal'

interface Vehicle {
  id: string
  slug: string
  name: string
  make: string
  model: string
  yearStart: number
  yearEnd: number
  engine: string | null
  score: number
  grade: string
  userRating: number
  maintenanceCost: number
  issueCount: number
}

interface AvailableVehicle {
  slug: string
  make: string
  model: string
  yearStart: number
  yearEnd: number
}

interface CompareClientProps {
  selectedVehicles: Vehicle[]
  allVehicles: AvailableVehicle[]
}

export function CompareClient({ selectedVehicles, allVehicles }: CompareClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isModalOpen, setIsModalOpen] = useState(false)

  const updateVehicles = (slugs: string[]) => {
    const params = new URLSearchParams(searchParams.toString())
    if (slugs.length > 0) {
      params.set('vehicles', slugs.join(','))
    } else {
      params.delete('vehicles')
    }
    router.push(`/compare?${params.toString()}`)
  }

  const addVehicle = (slug: string) => {
    const currentSlugs = selectedVehicles.map(v => v.slug)
    if (!currentSlugs.includes(slug) && currentSlugs.length < 4) {
      updateVehicles([...currentSlugs, slug])
    }
  }

  const removeVehicle = (slug: string) => {
    const currentSlugs = selectedVehicles.map(v => v.slug)
    updateVehicles(currentSlugs.filter(s => s !== slug))
  }

  // Filter out already selected vehicles
  const availableVehicles = allVehicles.filter(
    v => !selectedVehicles.some(sv => sv.slug === v.slug)
  )

  // Create array of 4 slots
  const slots = Array.from({ length: 4 }, (_, i) => {
    return selectedVehicles[i] || null
  })

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {slots.map((vehicle, index) => (
          vehicle ? (
            <CompareCard
              key={vehicle.slug}
              vehicle={vehicle}
              onRemove={() => removeVehicle(vehicle.slug)}
            />
          ) : (
            <button
              key={`empty-${index}`}
              onClick={() => setIsModalOpen(true)}
              className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center h-full min-h-[400px] hover:border-primary-blue hover:bg-gray-50 transition-all group"
            >
              <div className="w-16 h-16 rounded-full bg-gray-100 group-hover:bg-primary-blue/10 flex items-center justify-center mb-4 transition-colors">
                <svg className="w-8 h-8 text-gray-400 group-hover:text-primary-blue transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-600 group-hover:text-primary-blue transition-colors">
                Click to add car to comparison
              </p>
            </button>
          )
        ))}
      </div>

      <VehicleSelectorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={addVehicle}
        availableVehicles={availableVehicles}
      />
    </>
  )
}
