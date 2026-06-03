export function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function formatPrice(price: number): string {
  if (price >= 1000) {
    return `$${(price / 1000).toFixed(0)}k`
  }
  return `$${price.toLocaleString()}`
}

export function formatPriceRange(low: number, high: number): string {
  return `${formatPrice(low)}–${formatPrice(high)}`
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}
