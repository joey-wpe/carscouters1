import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AboutDropdown } from '@/components/AboutDropdown'
import { LayoutWithComparison } from '@/components/LayoutWithComparison'
import Image from 'next/image'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'CarScouters - Vehicle Reliability Data & Risk Scoring',
  description: 'Data-driven reliability scores for used vehicles. Grade A-F risk assessment powered by NHTSA data, TSBs, and verified failure patterns.',
  keywords: 'used car reliability, vehicle risk score, NHTSA data, car buying guide, repair cost estimate',
  authors: [{ name: 'CarScouters' }],
  openGraph: {
    title: 'CarScouters - Vehicle Reliability Data & Risk Scoring',
    description: 'Data-driven reliability scores for used vehicles.',
    url: 'https://carscouters.com',
    siteName: 'CarScouters',
    locale: 'en_US',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@800,700,500&display=swap" rel="stylesheet" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap" rel="stylesheet" />
      </head>
      <body
        className={`${inter.variable} font-sans antialiased bg-white text-gray-900`}
      >
        <header className="sticky top-0 z-50 bg-white border-b-2 border-black">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
              <a href="/" className="flex items-center gap-2 flex-shrink-0">
                <Image
                  src="/logo-horizontal.png"
                  alt="Car Scouters"
                  width={240}
                  height={60}
                  priority
                />
              </a>
              <nav className="flex gap-8 flex-shrink-0 items-center ml-auto" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                <a
                  href="/"
                  className="text-sm font-bold text-gray-700 hover:text-black transition-colors"
                >
                  Score Vehicle
                </a>
                <a
                  href="/rankings"
                  className="text-sm font-bold text-gray-700 hover:text-black transition-colors"
                >
                  Rankings
                </a>
                <a
                  href="/compare"
                  className="text-sm font-bold text-gray-700 hover:text-black transition-colors"
                >
                  Compare
                </a>
                <AboutDropdown />
              </nav>
            </div>
          </div>
        </header>

        <LayoutWithComparison>
          <main className="min-h-screen">{children}</main>
        </LayoutWithComparison>

        <footer className="bg-white border-t-2 border-black mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <div>
                <div className="mb-4">
                  <Image
                    src="/logo-badge.png"
                    alt="Car Scouters"
                    width={100}
                    height={100}
                  />
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Data-driven reliability scores and reviews for used vehicles.
                </p>
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>Data Sources</h3>
                <ul className="text-sm text-gray-700 space-y-2 font-medium">
                  <li>NHTSA Complaints & Recalls</li>
                  <li>Technical Service Bulletins</li>
                  <li>Verified Community Reports</li>
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>Resources</h3>
                <ul className="text-sm text-gray-700 space-y-2 font-medium">
                  <li><a href="/rankings" className="hover:text-black transition-colors">Vehicle Rankings</a></li>
                  <li><a href="/compare" className="hover:text-black transition-colors">Compare Vehicles</a></li>
                  <li><a href="/" className="hover:text-black transition-colors">Score a Vehicle</a></li>
                  <li><a href="/about/methodology" className="hover:text-black transition-colors">Methodology</a></li>
                </ul>
              </div>
            </div>
            <div className="pt-8 border-t-2 border-gray-200">
              <p className="text-xs text-gray-600 font-medium">
                © {new Date().getFullYear()} CarScouters. Vehicle reliability scoring platform.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  )
}
