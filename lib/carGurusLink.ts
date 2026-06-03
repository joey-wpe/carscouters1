/**
 * Generate a Cars & Bids search URL for a specific vehicle
 *
 * Cars & Bids has very simple URL patterns:
 * Pattern: https://carsandbids.com/search/{make}/{model}
 *
 * Clean, straightforward marketplace for enthusiast cars
 */

interface MarketplaceLinkParams {
  make: string
  model: string
  yearStart: number
  yearEnd: number
}

export function generateMarketplaceLink({
  make,
  model,
}: MarketplaceLinkParams): string {
  // Clean up make/model for URL (lowercase, replace spaces/special chars with hyphens)
  const cleanMake = make.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  const cleanModel = model.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

  // Cars & Bids search URL
  return `https://carsandbids.com/search/${cleanMake}/${cleanModel}`
}

// Keep the old function name for backwards compatibility
export const generateCarGurusLink = generateMarketplaceLink
