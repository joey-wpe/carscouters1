'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { VehicleSelectorModal } from './VehicleSelectorModal'

interface ComparisonVehicle {
  slug: string
  name: string
}

interface AvailableVehicle {
  slug: string
  make: string
  model: string
  yearStart: number
  yearEnd: number
}

export function ComparisonFlyout() {
  const [isOpen, setIsOpen] = useState(false)
  const [vehicles, setVehicles] = useState<ComparisonVehicle[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [allVehicles, setAllVehicles] = useState<AvailableVehicle[]>([])
  const router = useRouter()

  // Load vehicles list
  useEffect(() => {
    fetch('/api/vehicles')
      .then(res => res.json())
      .then(data => setAllVehicles(data))
      .catch(() => {})
  }, [])

  // Load from localStorage on mount
  useEffect(() => {
    const loadVehicles = () => {
      const stored = localStorage.getItem('comparison-vehicles')
      if (stored) {
        try {
          setVehicles(JSON.parse(stored))
        } catch (e) {
          // Invalid JSON, ignore
        }
      }
    }
    loadVehicles()

    // Listen for custom event when vehicles are added
    const handleComparisonUpdate = () => {
      loadVehicles()
    }

    window.addEventListener('comparison-updated', handleComparisonUpdate)
    return () => window.removeEventListener('comparison-updated', handleComparisonUpdate)
  }, [])

  // Save to localStorage whenever vehicles change
  useEffect(() => {
    localStorage.setItem('comparison-vehicles', JSON.stringify(vehicles))
  }, [vehicles])

  const addVehicle = (slug: string) => {
    // Find vehicle details
    const vehicleData = allVehicles.find(v => v.slug === slug)
    if (!vehicleData) return

    const yearRange = vehicleData.yearStart === vehicleData.yearEnd
      ? `${vehicleData.yearStart}`
      : `${vehicleData.yearStart}–${vehicleData.yearEnd}`

    const vehicle: ComparisonVehicle = {
      slug,
      name: `${yearRange} ${vehicleData.make} ${vehicleData.model}`,
    }

    // Check if already added
    if (vehicles.some(v => v.slug === vehicle.slug)) {
      alert('This vehicle is already in your comparison list.')
      return
    }

    // Max 4 vehicles
    if (vehicles.length >= 4) {
      alert('You can compare up to 4 vehicles. Remove one to add another.')
      return
    }

    setVehicles(prev => [...prev, vehicle])
    window.dispatchEvent(new Event('comparison-updated'))
  }

  const removeVehicle = (slug: string) => {
    setVehicles(prev => prev.filter(v => v.slug !== slug))
    window.dispatchEvent(new Event('comparison-updated'))
  }

  const clearAll = () => {
    setVehicles([])
    window.dispatchEvent(new Event('comparison-updated'))
  }

  const goToComparison = () => {
    if (vehicles.length > 0) {
      const slugs = vehicles.map(v => v.slug).join(',')
      router.push(`/compare?vehicles=${slugs}`)
    }
  }

  // Create array of 4 slots
  const slots = Array.from({ length: 4 }, (_, i) => vehicles[i] || null)

  return (
    <>
      {/* Tab */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed right-0 top-1/2 -translate-y-1/2 bg-primary-blue text-white px-3 py-4 rounded-l-lg shadow-lg hover:bg-primary-blue/90 transition-all z-50 flex items-center gap-2"
        style={{ writingMode: 'vertical-rl' }}
      >
        <span className="font-semibold text-sm">
          Compare ({vehicles.length})
        </span>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      </button>

      {/* Flyout Panel */}
      <div
        className={`fixed right-0 top-0 h-full w-96 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-50 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-gray-50 border-b border-gray-200">
            <h2 className="text-lg font-bold text-gray-900">Compare Vehicles</h2>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content - Grid of 4 slots */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-2 gap-3">
              {slots.map((vehicle, index) => (
                vehicle ? (
                  <div
                    key={vehicle.slug}
                    className="relative p-3 bg-gray-50 rounded-lg border border-gray-200 min-h-[100px] flex flex-col"
                  >
                    <button
                      onClick={() => removeVehicle(vehicle.slug)}
                      className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                    <div className="flex-1 pr-6">
                      <p className="text-xs font-medium text-gray-900 leading-tight">
                        {vehicle.name}
                      </p>
                    </div>
                  </div>
                ) : (
                  <button
                    key={`empty-${index}`}
                    onClick={() => setIsModalOpen(true)}
                    className="p-3 border-2 border-dashed border-gray-300 rounded-lg min-h-[100px] flex flex-col items-center justify-center hover:border-primary-blue hover:bg-gray-50 transition-all group"
                  >
                    <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-primary-blue/10 flex items-center justify-center mb-2 transition-colors">
                      <svg className="w-4 h-4 text-gray-400 group-hover:text-primary-blue transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <p className="text-xs font-medium text-gray-600 group-hover:text-primary-blue transition-colors">
                      Add vehicle
                    </p>
                  </button>
                )
              ))}
            </div>

            {vehicles.length > 0 && (
              <button
                onClick={clearAll}
                className="w-full mt-4 py-2 px-4 text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Footer */}
          {vehicles.length > 0 && (
            <div className="p-4 border-t border-gray-200">
              <button
                onClick={goToComparison}
                className="w-full py-2 px-4 bg-accent-orange text-gray-900 font-semibold rounded-lg hover:bg-accent-orange-dark transition-colors shadow-sm"
              >
                Compare {vehicles.length} Vehicle{vehicles.length !== 1 ? 's' : ''}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Vehicle Selector Modal */}
      <VehicleSelectorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={addVehicle}
        availableVehicles={allVehicles.filter(v => !vehicles.some(cv => cv.slug === v.slug))}
      />
    </>
  )
}

// Hook to add vehicle to comparison from anywhere
export function useAddToComparison() {
  const addToComparison = (vehicle: ComparisonVehicle) => {
    const stored = localStorage.getItem('comparison-vehicles')
    let vehicles: ComparisonVehicle[] = []

    if (stored) {
      try {
        vehicles = JSON.parse(stored)
      } catch (e) {
        // Invalid JSON, ignore
      }
    }

    // Check if already added
    if (vehicles.some(v => v.slug === vehicle.slug)) {
      alert('This vehicle is already in your comparison list.')
      return false
    }

    // Max 4 vehicles
    if (vehicles.length >= 4) {
      alert('You can compare up to 4 vehicles. Remove one to add another.')
      return false
    }

    vehicles.push(vehicle)
    localStorage.setItem('comparison-vehicles', JSON.stringify(vehicles))

    // Trigger custom event for other components to update
    window.dispatchEvent(new Event('comparison-updated'))

    return true
  }

  return { addToComparison }
}
