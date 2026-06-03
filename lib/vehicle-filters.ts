import { prisma } from './db'

export interface VehicleData {
  make: string
  model: string
  yearStart: number
  yearEnd: number
}

export interface VehicleFilterOptions {
  vehicles: VehicleData[]
}

export async function getVehicleFilterOptions(): Promise<VehicleFilterOptions> {
  // Get all vehicles with issues (only show vehicles we have data for)
  const vehicles = await prisma.vehicle.findMany({
    where: {
      issues: {
        some: {}, // Only vehicles with at least one issue
      },
    },
    select: {
      make: true,
      model: true,
      yearStart: true,
      yearEnd: true,
    },
  })

  return {
    vehicles,
  }
}
