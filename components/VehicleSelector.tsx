'use client'

import { useState, useMemo } from 'react'
import type { VehicleFilterOptions } from '@/lib/vehicle-filters'

interface VehicleSelectorProps {
  initialMake?: string
  initialModel?: string
  initialYearStart?: string
  initialYearEnd?: string
  onFilterChange: (key: string, value: string) => void
  filterOptions: VehicleFilterOptions
}

export function VehicleSelector({
  initialMake = '',
  initialModel = '',
  initialYearStart = '',
  initialYearEnd = '',
  onFilterChange,
  filterOptions,
}: VehicleSelectorProps) {
  const [selectedMake, setSelectedMake] = useState(initialMake)
  const [selectedModel, setSelectedModel] = useState(initialModel)
  const [selectedYearStart, setSelectedYearStart] = useState(initialYearStart)
  const [selectedYearEnd, setSelectedYearEnd] = useState(initialYearEnd)

  // Get all unique makes
  const availableMakes = useMemo(() => {
    const makes = Array.from(new Set(filterOptions.vehicles.map(v => v.make))).sort()
    return makes
  }, [filterOptions.vehicles])

  // Filter models based on selected make
  const availableModels = useMemo(() => {
    if (!selectedMake) return []
    const models = Array.from(
      new Set(
        filterOptions.vehicles
          .filter(v => v.make === selectedMake)
          .map(v => v.model)
      )
    ).sort()
    return models
  }, [selectedMake, filterOptions.vehicles])

  // Filter year ranges based on selected make + model
  const availableYearRanges = useMemo(() => {
    if (!selectedMake || !selectedModel) return []
    return filterOptions.vehicles
      .filter(v => v.make === selectedMake && v.model === selectedModel)
      .map(v => ({ yearStart: v.yearStart, yearEnd: v.yearEnd }))
      .sort((a, b) => b.yearStart - a.yearStart)
  }, [selectedMake, selectedModel, filterOptions.vehicles])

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
    onFilterChange('cascadeMake', value)
  }

  const handleModelChange = (value: string) => {
    setSelectedModel(value)
    setSelectedYearStart('')
    setSelectedYearEnd('')
    onFilterChange('cascadeModel', value)
  }

  const handleYearStartChange = (value: string) => {
    setSelectedYearStart(value)
    setSelectedYearEnd('')
    onFilterChange('cascadeYearStart', value)
  }

  const handleYearEndChange = (value: string) => {
    setSelectedYearEnd(value)
    onFilterChange('yearEnd', value)
  }

  const handleClear = () => {
    setSelectedMake('')
    setSelectedModel('')
    setSelectedYearStart('')
    setSelectedYearEnd('')
    // Clear all 4 params at once to avoid race conditions
    onFilterChange('clearVehicle', '')
  }

  const hasActiveFilters = selectedMake || selectedModel || selectedYearStart || selectedYearEnd

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
          Vehicle
        </h3>
        {hasActiveFilters && (
          <button
            onClick={handleClear}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      <div className="space-y-2">
        {/* Make Selector */}
        <div>
          <label className="block text-xs text-gray-600 font-bold mb-1">Make</label>
          <select
            value={selectedMake}
            onChange={e => handleMakeChange(e.target.value)}
            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:border-black transition-all font-medium"
          >
            <option value="">All Makes</option>
            {availableMakes.map(make => (
              <option key={make} value={make}>
                {make}
              </option>
            ))}
          </select>
        </div>

        {/* Model Selector */}
        <div>
          <label className="block text-xs text-gray-600 font-bold mb-1">Model</label>
          <select
            value={selectedModel}
            onChange={e => handleModelChange(e.target.value)}
            disabled={!selectedMake}
            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:border-black transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50 font-medium"
          >
            <option value="">All Models</option>
            {availableModels.map(model => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </select>
        </div>

        {/* Year Range - Combined */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-600 font-bold mb-1">Year From</label>
            <select
              value={selectedYearStart}
              onChange={e => handleYearStartChange(e.target.value)}
              disabled={!selectedMake || !selectedModel}
              className="w-full px-2 py-2 border-2 border-gray-300 rounded-lg text-xs text-gray-900 bg-white focus:outline-none focus:border-black transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50 font-medium"
            >
              <option value="">All</option>
              {uniqueYearStarts.map(year => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-600 font-bold mb-1">To</label>
            <select
              value={selectedYearEnd}
              onChange={e => handleYearEndChange(e.target.value)}
              disabled={!selectedYearStart}
              className="w-full px-2 py-2 border-2 border-gray-300 rounded-lg text-xs text-gray-900 bg-white focus:outline-none focus:border-black transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50 font-medium"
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

      {selectedMake && (
        <div className="text-xs text-gray-600 font-medium">
          Showing: <span className="font-bold text-gray-900">{selectedMake}</span>
          {selectedModel && <span className="font-bold text-gray-900"> {selectedModel}</span>}
          {selectedYearStart && <span className="text-gray-700"> ({selectedYearStart}{selectedYearEnd && selectedYearEnd !== selectedYearStart ? `–${selectedYearEnd}` : ''})</span>}
        </div>
      )}
    </div>
  )
}
