export interface ParsedListing {
  year?: number
  make?: string
  model?: string
  mileage?: number
  price?: number
  confidence: 'high' | 'medium' | 'low'
  source: 'cargurus' | 'autotrader' | 'cars.com' | 'unknown'
}

export function parseListingUrl(url: string): ParsedListing {
  const result: ParsedListing = {
    confidence: 'low',
    source: 'unknown',
  }

  try {
    const urlObj = new URL(url)
    const hostname = urlObj.hostname.toLowerCase()

    if (hostname.includes('cargurus')) {
      result.source = 'cargurus'
      return parseCarGurusUrl(urlObj, result)
    } else if (hostname.includes('autotrader')) {
      result.source = 'autotrader'
      return parseAutotraderUrl(urlObj, result)
    } else if (hostname.includes('cars.com')) {
      result.source = 'cars.com'
      return parseCarsComUrl(urlObj, result)
    }

    return result
  } catch (error) {
    console.error('Error parsing listing URL:', error)
    return result
  }
}

function parseCarGurusUrl(urlObj: URL, result: ParsedListing): ParsedListing {
  // CarGurus URLs typically have format: /cars/...-{year}-{make}-{model}-...
  const pathParts = urlObj.pathname.split('/')
  const slugPart = pathParts.find(part => part.includes('-'))

  if (slugPart) {
    const parts = slugPart.split('-')
    const yearMatch = parts.find(p => /^(19|20)\d{2}$/.test(p))

    if (yearMatch) {
      result.year = parseInt(yearMatch)
      const yearIndex = parts.indexOf(yearMatch)
      if (yearIndex > 0 && yearIndex < parts.length - 1) {
        result.make = parts[yearIndex + 1]
        result.model = parts.slice(yearIndex + 2).join(' ')
        result.confidence = 'medium'
      }
    }
  }

  return result
}

function parseAutotraderUrl(urlObj: URL, result: ParsedListing): ParsedListing {
  // Autotrader URLs may have year/make/model in path or query params
  const pathParts = urlObj.pathname.split('/')
  const params = urlObj.searchParams

  // Try query params first
  const year = params.get('year')
  const make = params.get('make') || params.get('makeCode')
  const model = params.get('model') || params.get('modelCode')

  if (year && make && model) {
    result.year = parseInt(year)
    result.make = make
    result.model = model
    result.confidence = 'high'
  }

  return result
}

function parseCarsComUrl(urlObj: URL, result: ParsedListing): ParsedListing {
  // Cars.com URLs often have year-make-model in the path
  const pathMatch = urlObj.pathname.match(/(\d{4})-([^-]+)-([^/]+)/)

  if (pathMatch) {
    result.year = parseInt(pathMatch[1])
    result.make = pathMatch[2]
    result.model = pathMatch[3].replace(/-/g, ' ')
    result.confidence = 'medium'
  }

  return result
}
