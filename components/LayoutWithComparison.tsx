'use client'

import { usePathname } from 'next/navigation'
import { ComparisonFlyout } from './ComparisonFlyout'

export function LayoutWithComparison({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isHomepage = pathname === '/'

  return (
    <>
      {children}
      {!isHomepage && <ComparisonFlyout />}
    </>
  )
}
