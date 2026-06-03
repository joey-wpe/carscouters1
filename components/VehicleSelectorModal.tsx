'use client'

import { useState, useMemo } from 'react'

interface Vehicle {
  slug: string
  make: string
  model: string
  yearStart: number
  yearEnd: number
}

interface VehicleSelectorModalProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (slug: string) => void
  availableVehicles: Vehicle[]
}

export function VehicleSelectorModal({
  isOpen,
  onClose,
  onSelect,
  availableVehicles,
}: VehicleSelectorModalProps) {
  const [selectedMake, setSelectedMake] = useState('')
  const [selectedModel, setSelectedModel] = useState('')
  const [selectedYearStart, setSelectedYearStart] = useState('')
  const [selectedYearEnd, setSelectedYearEnd] = useState('')

  // Get all unique makes
  const availableMakes = useMemo(() => {
    const makes = Array.from(new Set(availableVehicles.map(v => v.make))).sort()
    return makes
  }, [availableVehicles])

  // Filter models based on selected make
  const availableModels = useMemo(() => {
    if (!selectedMake) return []
    const models = Array.from(
      new Set(
        availableVehicles
          .filter(v => v.make === selectedMake)
          .map(v => v.model)
      )
    ).sort()
    return models
  }, [selectedMake, availableVehicles])

  // Filter year ranges based on selected make + model
  const availableYearRanges = useMemo(() => {
    if (!selectedMake || !selectedModel) return []
    return availableVehicles
      .filter(v => v.make === selectedMake && v.model === selectedModel)
      .map(v => ({ yearStart: v.yearStart, yearEnd: v.yearEnd, slug: v.slug }))
      .sort((a, b) => b.yearStart - a.yearStart)
  }, [selectedMake, selectedModel, availableVehicles])

  // Get unique year starts
  const uniqueYearStarts = useMemo(() => {
    return Array.from(new Set(availableYearRanges.map(r => r.yearStart))).sort((a, b) => b - a)
  }, [availableYearRanges])

  // Get unique year ends for selected year start
  const uniqueYearEnds = useMemo(() => {
    if (!selectedYearStart) return []
    return availableYearRanges
      .filter(r => r.yearStart === parseInt(selectedYearStart))
      .map(r => r.yearEnd)
      .filter((value, index, self) => self.indexOf(value) === index)
      .sort((a, b) => b - a)
  }, [selectedYearStart, availableYearRanges])

  const handleMakeChange = (value: string) => {
    setSelectedMake(value)
    setSelectedModel('')
    setSelectedYearStart('')
    setSelectedYearEnd('')
  }

  const handleModelChange = (value: string) => {
    setSelectedModel(value)
    setSelectedYearStart('')
    setSelectedYearEnd('')
  }

  const handleYearStartChange = (value: string) => {
    setSelectedYearStart(value)
    setSelectedYearEnd('')
  }

  const handleYearEndChange = (value: string) => {
    setSelectedYearEnd(value)
  }

  const handleAdd = () => {
    // Find the matching vehicle
    const yearStart = parseInt(selectedYearStart)
    const yearEnd = selectedYearEnd ? parseInt(selectedYearEnd) : yearStart

    const vehicle = availableVehicles.find(
      v => v.make === selectedMake &&
           v.model === selectedModel &&
           v.yearStart === yearStart &&
           v.yearEnd === yearEnd
    )

    if (vehicle) {
      onSelect(vehicle.slug)
      // Reset form
      setSelectedMake('')
      setSelectedModel('')
      setSelectedYearStart('')
      setSelectedYearEnd('')
      onClose()
    }
  }

  const canAdd = selectedMake && selectedModel && selectedYearStart

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Header */}
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Add Vehicle to Compare
          </h2>
          <p className="text-sm text-gray-600 mb-6">
            Select a vehicle to add to your comparison
          </p>

          {/* Form */}
          <div className="space-y-4">
            {/* Make Selector */}
            <div>
              <label className="block text-xs font-semibold text-gray-900 uppercase tracking-wide mb-2">
                Make
              </label>
              <select
                value={selectedMake}
                onChange={e => handleMakeChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-transparent transition-all"
              >
                <option value="">Select make...</option>
                {availableMakes.map(make => (
                  <option key={make} value={make}>
                    {make}
                  </option>
                ))}
              </select>
            </div>

            {/* Model Selector */}
            <div>
              <label className="block text-xs font-semibold text-gray-900 uppercase tracking-wide mb-2">
                Model
              </label>
              <select
                value={selectedModel}
                onChange={e => handleModelChange(e.target.value)}
                disabled={!selectedMake}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50"
              >
                <option value="">Select model...</option>
                {availableModels.map(model => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </div>

            {/* Year Range */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-900 uppercase tracking-wide mb-2">
                  Year From
                </label>
                <select
                  value={selectedYearStart}
                  onChange={e => handleYearStartChange(e.target.value)}
                  disabled={!selectedMake || !selectedModel}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50"
                >
                  <option value="">Year...</option>
                  {uniqueYearStarts.map(year => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-900 uppercase tracking-wide mb-2">
                  To
                </label>
                <select
                  value={selectedYearEnd}
                  onChange={e => handleYearEndChange(e.target.value)}
                  disabled={!selectedYearStart}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50"
                >
                  <option value="">Same</option>
                  {uniqueYearEnds.map(year => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAdd}
              disabled={!canAdd}
              className="flex-1 px-4 py-2 bg-primary-blue text-white rounded-lg text-sm font-medium hover:bg-primary-blue/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Vehicle
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
