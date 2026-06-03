'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'

interface CriticReview {
  id: number
  title: string
  publication: string
  url: string
}

export default function TestCamryPage() {
  const [scrollY, setScrollY] = useState(0)
  const [heroCollapsed, setHeroCollapsed] = useState(false)
  const [activeReviewTab, setActiveReviewTab] = useState<'expert' | 'community'>('expert')
  const [activeVideoFilter, setActiveVideoFilter] = useState('most-viewed')
  const [criticReviews, setCriticReviews] = useState<CriticReview[]>([])

  useEffect(() => {
    // Fetch vehicle data including critic reviews
    fetch('/api/vehicle/toyota-camry-2018')
      .then(res => res.json())
      .then(data => {
        const reviews: CriticReview[] = []

        if (data.criticReview1Url && data.criticReview1Source) {
          reviews.push({
            id: 1,
            title: `${data.make} ${data.model} Review`,
            publication: data.criticReview1Source,
            url: data.criticReview1Url,
          })
        }

        if (data.criticReview2Url && data.criticReview2Source) {
          reviews.push({
            id: 2,
            title: `${data.make} ${data.model} Review`,
            publication: data.criticReview2Source,
            url: data.criticReview2Url,
          })
        }

        if (data.criticReview3Url && data.criticReview3Source) {
          reviews.push({
            id: 3,
            title: `${data.make} ${data.model} Review`,
            publication: data.criticReview3Source,
            url: data.criticReview3Url,
          })
        }

        setCriticReviews(reviews)
      })
      .catch(err => console.error('Error fetching vehicle data:', err))
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY
      setScrollY(scrollPosition)
      setHeroCollapsed(scrollPosition > 600)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      const offset = heroCollapsed ? 140 : 100
      const top = element.getBoundingClientRect().top + window.scrollY - offset
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  // Dummy data
  const reviewVideos = [
    { id: 1, title: 'Long Term Review', channel: 'Throttle House', views: '1.2M', thumbnail: '/api/placeholder/320/180' },
    { id: 2, title: 'First Drive Impressions', channel: 'Savagegeese', views: '850K', thumbnail: '/api/placeholder/320/180' },
    { id: 3, title: 'Ownership Experience', channel: 'Everyday Driver', views: '420K', thumbnail: '/api/placeholder/320/180' },
    { id: 4, title: 'Buyers Guide 2024', channel: 'The Straight Pipes', views: '680K', thumbnail: '/api/placeholder/320/180' },
    { id: 5, title: 'Track Test & Review', channel: 'Redline Reviews', views: '920K', thumbnail: '/api/placeholder/320/180' },
  ]

  // Fallback reviews if database is empty
  const fallbackReviews = [
    { id: 1, title: '2023 Toyota Camry Review: Still the Midsize Sedan Benchmark', publication: 'Motor Trend', url: '#' },
    { id: 2, title: 'Toyota Camry Long-Term Test: Final Update', publication: 'Car and Driver', url: '#' },
    { id: 3, title: 'Is the Camry Still the Best Family Sedan?', publication: 'Consumer Reports', url: '#' },
  ]

  const articleReviews = criticReviews.length > 0 ? criticReviews : fallbackReviews

  const communityDiscussions = [
    { id: 1, title: 'Just hit 200k miles on my 2018 Camry - AMA', subreddit: 'r/Toyota', username: 'camry_owner_2018', upvotes: 847, comments: 203, preview: 'Bought it new in 2018, mostly highway commute. Only major repair was...' },
    { id: 2, title: 'Camry vs Accord - real world reliability comparison after 5 years', subreddit: 'r/whatcarshouldIbuy', username: 'data_driven_buyer', upvotes: 1342, comments: 456, preview: 'I tracked maintenance costs for both my Camry and my brothers Accord...' },
    { id: 3, title: 'The 2018+ Camry is criminally underrated for enthusiasts', subreddit: 'r/cars', username: 'sleeper_sedan', upvotes: 623, comments: 189, preview: 'Hear me out - the V6 model with the TRD bits is actually fun to drive...' },
  ]

  const similarCars = [
    { name: '2018–2023 Honda Accord', score: 87, communityScore: 84, grade: 'A' },
    { name: '2019–2024 Mazda6', score: 84, communityScore: 81, grade: 'A' },
    { name: '2017–2022 Nissan Altima', score: 76, communityScore: 73, grade: 'B' },
  ]

  const knownIssues = [
    {
      component: 'Transmission',
      title: '8-Speed Automatic Transmission Failure',
      severity: 'Severe',
      prevalence: 'Uncommon',
      cost: '$9,000+',
      nhtsaCount: 25,
      description: 'Lawsuits allege Toyota\'s UA80 eight-speed transmission fails due to excessive heat and premature wear, leading to symptoms like early upshifts, faulty software, defective torque converters, slipped gears, delayed shifts, missed gear shifts, delayed engagement, harsh shifting, burning smells, unusual noises, and loss of power.',
      sourceUrl: 'https://www.autoblog.com/news/toyota-transmission-lawsuit-new-jersey'
    },
    {
      component: 'Electrical',
      title: 'Electrical System/Battery Drain',
      severity: 'Moderate',
      prevalence: 'Uncommon',
      cost: '$700+',
      nhtsaCount: 60,
      description: 'Owners have reported issues with parasitic electrical drains, leading to situations where vehicles wouldn\'t start or were completely dead, often linked to the Data Communication Module (DCM) and acknowledged by Toyota in Technical Service Bulletin TSB-0089-21.',
      sourceUrl: 'https://www.carcomplaints.com/Toyota/Camry/2020/electrical/electrical_system.shtml'
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Add Google Fonts */}
      <style jsx global>{`
        @import url('https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@800,700,500&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap');
      `}</style>

      {/* Hero Image Section */}
      <div className="relative h-[500px] bg-gray-900">
        <Image
          src="/images/vehicles/toyota-camry-2018.jpg"
          alt="2018-2022 Toyota Camry"
          fill
          className="object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Overlay Content */}
        <div className="absolute bottom-0 left-0 right-0">
          <div className="max-w-[1280px] mx-auto px-6 pb-8">
            <h1 className="text-5xl font-bold text-white mb-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
              2018–2022 Toyota Camry
            </h1>
            <p className="text-xl text-gray-200 mb-6">Mid-size Sedan</p>

            {/* Scores */}
            <div className="flex items-center gap-6 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-2xl font-bold text-white">88</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-white">Critics Score</span>
                  <span className="text-xs text-gray-300">47 reviews</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-2xl font-bold text-white">91</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-white">Owner Score</span>
                  <span className="text-xs text-gray-300">Coming soon</span>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-400 rounded-full shadow-lg">
                <span className="text-sm">⭐</span>
                <span className="text-sm font-bold text-gray-900">CarScouters Certified</span>
              </div>
            </div>

            {/* Stat Pills */}
            <div className="flex flex-wrap gap-2">
              <div className="bg-white/90 backdrop-blur rounded-full px-4 py-1.5">
                <span className="text-sm font-semibold text-gray-900">2018–2022</span>
              </div>
              <div className="bg-white/90 backdrop-blur rounded-full px-4 py-1.5">
                <span className="text-sm font-semibold text-gray-900">2.5L 4-cyl</span>
              </div>
              <div className="bg-white/90 backdrop-blur rounded-full px-4 py-1.5">
                <span className="text-sm font-semibold text-gray-900">29/41 MPG</span>
              </div>
              <div className="bg-white/90 backdrop-blur rounded-full px-4 py-1.5">
                <span className="text-sm font-semibold text-gray-900">5 seats</span>
              </div>
              <div className="bg-white/90 backdrop-blur rounded-full px-4 py-1.5">
                <span className="text-sm font-semibold text-gray-900">$14k–$25k</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Anchor Nav */}
      <div className="sticky top-20 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-[1280px] mx-auto px-6">
          <nav className="flex items-center gap-8 py-4 text-sm font-semibold text-gray-600">
            <button onClick={() => scrollToSection('reviews')} className="hover:text-gray-900 transition-colors">Reviews</button>
            <button onClick={() => scrollToSection('reliability')} className="hover:text-gray-900 transition-colors">Reliability</button>
            <button onClick={() => scrollToSection('issues')} className="hover:text-gray-900 transition-colors">Issues</button>
            <button onClick={() => scrollToSection('similar')} className="hover:text-gray-900 transition-colors">Similar</button>
            <button onClick={() => scrollToSection('for-sale')} className="hover:text-gray-900 transition-colors">For Sale</button>
          </nav>
        </div>
      </div>

      {/* Main Content + Sidebar */}
      <div className="max-w-[1280px] mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-8">
          {/* Main Content */}
          <div className="space-y-6">

            {/* What Scouts Say */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>What Scouts Say</h2>

              <div className="bg-white rounded-lg p-5 border-2 border-gray-200 mb-3">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Critics Consensus</h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  The Camry earns near-universal praise for exceptional reliability and fuel efficiency. Reviewers consistently highlight smooth ride quality and strong value retention.
                </p>
              </div>

              <div className="bg-white rounded-lg p-5 border-2 border-gray-200 mb-4">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Community Says</h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Owners appreciate dependability and low ownership costs, though some report transmission issues and electrical problems with battery drain.
                </p>
              </div>

              <button onClick={() => scrollToSection('reviews')} className="text-sm font-bold text-[#3B82F6] hover:underline">
                Read full reviews ↓
              </button>
            </section>

            {/* Reviews Section - Tabbed */}
            <section id="reviews" className="scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>Reviews</h2>

                {/* Tabs */}
                <div className="flex items-center gap-3 mb-8">
                  <button
                    onClick={() => setActiveReviewTab('expert')}
                    className={`px-6 py-3 font-bold text-sm rounded-full transition-all border-2 border-black ${
                      activeReviewTab === 'expert'
                        ? 'bg-black text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                    style={{ fontFamily: 'Cabinet Grotesk, sans-serif', boxShadow: activeReviewTab === 'expert' ? '2px 2px 0px #000' : 'none' }}
                  >
                    Expert Analysis (47)
                  </button>
                  <button
                    onClick={() => setActiveReviewTab('community')}
                    className={`px-6 py-3 font-bold text-sm rounded-full transition-all border-2 border-black ${
                      activeReviewTab === 'community'
                        ? 'bg-black text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                    style={{ fontFamily: 'Cabinet Grotesk, sans-serif', boxShadow: activeReviewTab === 'community' ? '2px 2px 0px #000' : 'none' }}
                  >
                    Community (1,247)
                  </button>
                </div>

                {/* Expert Analysis Tab */}
                {activeReviewTab === 'expert' && (
                  <div className="space-y-4">
                    {articleReviews.map((article) => (
                      <a
                        key={article.id}
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block bg-white rounded-xl p-6 border-2 border-gray-200 hover:border-black transition-all"
                      >
                        <h3 className="text-base font-bold text-gray-900 mb-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                          {article.title}
                        </h3>
                        <div className="flex items-center gap-3 text-xs text-gray-600">
                          <span className="font-semibold">{article.publication}</span>
                          <span>→</span>
                        </div>
                      </a>
                    ))}
                  </div>
                )}

                {/* Community Discussions Tab */}
                {activeReviewTab === 'community' && (
                  <div className="space-y-4">
                    {communityDiscussions.map((discussion) => (
                      <div key={discussion.id} className="bg-white rounded-xl p-6 border-2 border-gray-200">
                        <div className="flex items-start gap-4">
                          <div className="flex flex-col items-center gap-2">
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                              <span className="text-lg">👍</span>
                            </div>
                            <span className="text-xs font-bold text-gray-700">{discussion.upvotes}</span>
                          </div>
                          <div className="flex-1">
                            <h3 className="text-base font-bold text-gray-900 mb-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                              {discussion.title}
                            </h3>
                            <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                              {discussion.preview}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-gray-600">
                              <span className="font-semibold">{discussion.subreddit}</span>
                              <span>·</span>
                              <span>u/{discussion.username}</span>
                              <span>·</span>
                              <span>{discussion.comments} comments</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
            </section>

            {/* Reliability Breakdown */}
            <section id="reliability">
              <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>Third-Party Ratings</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <a href="https://www.nhtsa.gov/vehicle/2020/TOYOTA/CAMRY/4%20DR/FWD#ratings" target="_blank" rel="noopener noreferrer" className="bg-white rounded-xl p-6 text-center border-2 border-black hover:border-primary-blue transition-colors group" style={{ boxShadow: '4px 4px 0px #000' }}>
                  <div className="text-sm font-bold text-gray-500 mb-3 uppercase tracking-wider">NHTSA Safety</div>
                  <div className="text-5xl font-bold text-[#10B981] mb-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>5<span className="text-2xl text-gray-400">★</span></div>
                  <div className="text-xs text-gray-600 group-hover:text-primary-blue">Overall Safety Rating</div>
                </a>
                <div className="bg-white rounded-xl p-6 text-center border-2 border-gray-300" style={{ boxShadow: '4px 4px 0px #e5e7eb' }}>
                  <div className="text-sm font-bold text-gray-400 mb-3 uppercase tracking-wider">Consumer Reports</div>
                  <div className="text-5xl font-bold text-gray-300 mb-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>—</div>
                  <div className="text-xs text-gray-400">Data pending</div>
                </div>
                <div className="bg-white rounded-xl p-6 text-center border-2 border-gray-300" style={{ boxShadow: '4px 4px 0px #e5e7eb' }}>
                  <div className="text-sm font-bold text-gray-400 mb-3 uppercase tracking-wider">JD Power</div>
                  <div className="text-5xl font-bold text-gray-300 mb-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>—</div>
                  <div className="text-xs text-gray-400">Data pending</div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-xl p-4 border-2 border-blue-200">
                <p className="text-xs text-gray-700">
                  <span className="font-bold">NHTSA Complaints:</span> <a href="https://www.nhtsa.gov/complaints#search?make=Toyota&model=Camry&modelYear=2018" target="_blank" rel="noopener noreferrer" className="text-primary-blue hover:underline font-bold">703 total complaints</a> filed for this generation
                </p>
              </div>
            </section>

            {/* Known Issues */}
            <section id="issues" className="scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>Known Issues</h2>

                <div className="mb-6 bg-blue-50 rounded-xl p-4 border-2 border-blue-200">
                  <p className="text-xs text-gray-700">
                    <span className="font-bold">Note:</span> Data from NHTSA complaints, TSBs, and verified owner reports.
                  </p>
                </div>

                <div className="space-y-4">
                  {knownIssues.map((issue, index) => (
                    <div key={index} className="bg-white rounded-xl p-6 border-2 border-gray-200 hover:border-black transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-100 px-2 py-1 rounded">{issue.component}</span>
                          <h3 className="text-lg font-bold text-gray-900 mt-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>{issue.title}</h3>
                        </div>
                        <div className="flex gap-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold border-2 ${
                            issue.severity === 'Severe' ? 'bg-red-50 text-red-700 border-red-300' :
                            issue.severity === 'Moderate' ? 'bg-yellow-50 text-yellow-700 border-yellow-300' :
                            'bg-green-50 text-green-700 border-green-300'
                          }`}>
                            {issue.severity}
                          </span>
                          <span className="px-3 py-1 bg-gray-100 text-gray-700 border-2 border-gray-200 rounded-full text-xs font-bold">
                            {issue.prevalence}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 mb-3">{issue.description}</p>
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-gray-600">Repair Cost:</span> <span className="text-gray-900">{issue.cost}</span>
                          {issue.nhtsaCount && (
                            <span className="ml-4">
                              <span className="font-bold text-gray-600">NHTSA Complaints:</span> <span className="text-gray-900">{issue.nhtsaCount}</span>
                            </span>
                          )}
                        </div>
                        {issue.sourceUrl && (
                          <a href={issue.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary-blue hover:text-primary-blue-dark font-bold">
                            View Source →
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
            </section>

            {/* DEPRECIATION SECTION - HIDDEN UNTIL DATA IS AVAILABLE */}
            {/* See CLAUDE.md for full code to re-enable */}

            {/* Similar Cars */}
            <section id="similar" className="scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>Similar Cars</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {similarCars.map((car, i) => (
                    <div key={i} className="bg-white rounded-xl overflow-hidden border-2 border-black hover:shadow-lg transition-all group" style={{ boxShadow: '4px 4px 0px #000' }}>
                      <div className="aspect-[4/3] bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                        <svg className="w-20 h-20 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                        </svg>
                      </div>
                      <div className="p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                          {car.name}
                        </h3>

                        <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-200">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs text-gray-600 font-bold">Critics</span>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-1 bg-[#10B981] text-white rounded-md font-bold text-xs">
                                {car.grade}
                              </span>
                              <span className="text-xl font-bold text-gray-900">{car.score}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-600 font-bold">Community</span>
                            <span className="text-xl font-bold text-[#3B82F6]">{car.communityScore}</span>
                          </div>
                        </div>

                        <button className="w-full bg-black text-white font-bold py-3 px-6 rounded-full border-2 border-black hover:bg-gray-800 transition-all" style={{ fontFamily: 'Cabinet Grotesk, sans-serif', boxShadow: '2px 2px 0px #000' }}>
                          Compare →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
            </section>

            {/* Find Your Camry */}
            <section id="for-sale" className="scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>Find Your Camry</h2>

              <div className="bg-[#DBEAFE] rounded-2xl p-8 border-2 border-black" style={{ boxShadow: '4px 4px 0px #000' }}>
                <div className="max-w-2xl mx-auto text-center">
                  <p className="text-base font-bold text-gray-900 mb-6" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                    Browse available listings on CarGurus
                  </p>
                  <a
                    href="https://www.cargurus.com/Cars/l-Used-Toyota-Camry-d292"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block bg-black text-white font-bold px-8 py-4 rounded-full hover:bg-gray-800 transition-all border-2 border-black"
                    style={{ fontFamily: 'Cabinet Grotesk, sans-serif', boxShadow: '2px 2px 0px #000' }}
                  >
                    View Listings →
                  </a>
                  <p className="text-xs text-gray-600 mt-4">
                    Find the best deals from trusted dealers nationwide
                  </p>
                </div>
              </div>
            </section>

            {/* Video Reviews */}
            <section className="scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>Video Reviews</h2>

                <div className="flex gap-3 mb-8">
                  <button
                    onClick={() => setActiveVideoFilter('most-viewed')}
                    className={`px-6 py-3 font-bold text-sm rounded-full transition-all border-2 border-black ${
                      activeVideoFilter === 'most-viewed'
                        ? 'bg-black text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                    style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}
                  >
                    Most Viewed
                  </button>
                  <button
                    onClick={() => setActiveVideoFilter('recent')}
                    className={`px-6 py-3 font-bold text-sm rounded-full transition-all border-2 border-black ${
                      activeVideoFilter === 'recent'
                        ? 'bg-black text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                    style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}
                  >
                    Recent
                  </button>
                  <button
                    onClick={() => setActiveVideoFilter('long-term')}
                    className={`px-6 py-3 font-bold text-sm rounded-full transition-all border-2 border-black ${
                      activeVideoFilter === 'long-term'
                        ? 'bg-black text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                    style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}
                  >
                    Long-term
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {reviewVideos.map((video) => (
                    <div key={video.id} className="bg-white rounded-xl overflow-hidden border-2 border-gray-200 hover:border-black transition-all">
                      <div className="aspect-video bg-gradient-to-br from-gray-900 to-gray-700 flex items-center justify-center">
                        <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center">
                          <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                          </svg>
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="text-sm font-bold text-gray-900 mb-2 line-clamp-2" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
                          {video.title}
                        </h3>
                        <div className="flex items-center justify-between text-xs text-gray-600">
                          <span className="font-bold">{video.channel}</span>
                          <span>{video.views} views</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
            </section>

          </div>

          {/* Sticky Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-28 bg-white rounded-lg p-5 border-2 border-gray-300">

              {/* Compact Scores */}
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200">
                <div className="flex flex-col items-center">
                  <div className="w-14 h-14 bg-[#10B981] rounded-full flex items-center justify-center border-2 border-black mb-1">
                    <span className="text-2xl font-bold text-white" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>88</span>
                  </div>
                  <span className="text-[10px] font-bold text-gray-600">Critics</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-14 h-14 bg-[#3B82F6] rounded-full flex items-center justify-center border-2 border-black mb-1">
                    <span className="text-2xl font-bold text-white" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>91</span>
                  </div>
                  <span className="text-[10px] font-bold text-gray-600">Community</span>
                </div>
              </div>

              {/* CarScouters Certified Badge */}
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-200">
                <span className="text-sm">⭐</span>
                <span className="text-xs font-bold text-gray-900" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>CarScouters Certified</span>
              </div>

              {/* The Verdict */}
              <div className="mb-4 pb-4 border-b border-gray-200">
                <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">The Verdict</h3>

                {/* Pros */}
                <div className="mb-3">
                  <div className="space-y-1.5">
                    <div className="flex items-start gap-2">
                      <span className="text-[#10B981] text-sm flex-shrink-0">✓</span>
                      <span className="text-[13px] text-gray-700">Exceptional reliability</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-[#10B981] text-sm flex-shrink-0">✓</span>
                      <span className="text-[13px] text-gray-700">Strong resale value</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-[#10B981] text-sm flex-shrink-0">✓</span>
                      <span className="text-[13px] text-gray-700">Excellent fuel economy</span>
                    </div>
                  </div>
                </div>

                {/* Cons */}
                <div>
                  <div className="space-y-1.5">
                    <div className="flex items-start gap-2">
                      <span className="text-orange-500 text-sm flex-shrink-0">⚠</span>
                      <span className="text-[13px] text-gray-700">Conservative styling</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-orange-500 text-sm flex-shrink-0">⚠</span>
                      <span className="text-[13px] text-gray-700">Infotainment lags</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-orange-500 text-sm flex-shrink-0">⚠</span>
                      <span className="text-[13px] text-gray-700">Less engaging dynamics</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* At a Glance */}
              <div className="mb-4 pb-4 border-b border-gray-200">
                <div className="flex flex-wrap gap-2">
                  <span className="bg-[#D1FAE5] border border-[#10B981] rounded-full px-3 py-1 text-[11px] font-bold text-gray-900 flex items-center gap-1">
                    <span>✓</span> Highly Recommended
                  </span>
                  <span className="bg-[#DBEAFE] border border-[#3B82F6] rounded-full px-3 py-1 text-[11px] font-bold text-gray-900 flex items-center gap-1">
                    <span>👨‍👩‍👧</span> Best for Families
                  </span>
                </div>
              </div>

              {/* Jump To */}
              <div>
                <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Jump To</h3>
                <nav className="space-y-1">
                  <button onClick={() => scrollToSection('reviews')} className="block w-full text-left text-xs text-gray-600 hover:text-black transition-all py-1 flex items-center gap-1">
                    <span className="text-gray-400">→</span> Reviews
                  </button>
                  <button onClick={() => scrollToSection('reliability')} className="block w-full text-left text-xs text-gray-600 hover:text-black transition-all py-1 flex items-center gap-1">
                    <span className="text-gray-400">→</span> Reliability
                  </button>
                  <button onClick={() => scrollToSection('issues')} className="block w-full text-left text-xs text-gray-600 hover:text-black transition-all py-1 flex items-center gap-1">
                    <span className="text-gray-400">→</span> Known Issues
                  </button>
                  <button onClick={() => scrollToSection('similar')} className="block w-full text-left text-xs text-gray-600 hover:text-black transition-all py-1 flex items-center gap-1">
                    <span className="text-gray-400">→</span> Similar Cars
                  </button>
                  <button onClick={() => scrollToSection('for-sale')} className="block w-full text-left text-xs text-gray-600 hover:text-black transition-all py-1 flex items-center gap-1">
                    <span className="text-gray-400">→</span> For Sale
                  </button>
                </nav>
              </div>

            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
