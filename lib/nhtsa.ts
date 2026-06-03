const NHTSA_BASE_URL = process.env.NHTSA_BASE_URL || 'https://api.nhtsa.gov'

export interface NHTSARecall {
  NHTSACampaignNumber: string
  Summary: string
  Component: string
  Consequence: string
}

export interface NHTSAComplaint {
  ODINumber: string
  Summary: string
  Component: string
}

export async function fetchRecalls(
  make: string,
  model: string,
  modelYear: number
): Promise<NHTSARecall[]> {
  try {
    const url = `${NHTSA_BASE_URL}/recalls/recallsByVehicle?make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}&modelYear=${modelYear}`
    const response = await fetch(url)

    if (!response.ok) {
      console.error(`NHTSA recalls API error: ${response.status}`)
      return []
    }

    const data = await response.json()
    return data.results || []
  } catch (error) {
    console.error('Error fetching NHTSA recalls:', error)
    return []
  }
}

export async function fetchComplaints(
  make: string,
  model: string,
  modelYear: number
): Promise<NHTSAComplaint[]> {
  try {
    const url = `${NHTSA_BASE_URL}/complaints/complaintsByVehicle?make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}&modelYear=${modelYear}`
    const response = await fetch(url)

    if (!response.ok) {
      console.error(`NHTSA complaints API error: ${response.status}`)
      return []
    }

    const data = await response.json()
    return data.results || []
  } catch (error) {
    console.error('Error fetching NHTSA complaints:', error)
    return []
  }
}

export function normalizeComplaintCount(
  complaintCount: number,
  estimatedSalesVolume: number
): number {
  if (estimatedSalesVolume === 0) return 0
  return (complaintCount / estimatedSalesVolume) * 10000
}

export function estimateSalesVolume(
  make: string,
  yearStart: number,
  yearEnd: number
): number {
  // Rough estimates - in production, this should come from actual sales data
  const years = yearEnd - yearStart + 1
  const volumePerYear: Record<string, number> = {
    'toyota': 300000,
    'honda': 250000,
    'ford': 350000,
    'chevrolet': 300000,
    'nissan': 200000,
    'ram': 250000,
    'jeep': 200000,
  }

  const baseVolume = volumePerYear[make.toLowerCase()] || 150000
  return baseVolume * years
}
