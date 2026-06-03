'use client'

import { useState } from 'react'
import Image from 'next/image'

const heroSlides = [
  {
    id: 1,
    title: 'Most-Improved Reliability This Generation',
    vehicle: '2024 Mazda CX-50',
    slug: 'mazda-cx5-2017',
    score: 'B+ → A-',
    description: 'Engineers fixed the turbo oil consumption issues that plagued early models',
    criticsScore: 85,
    ownerScore: 78,
    imageUrl: '/images/vehicles/mazda-cx-5-2017.jpg',
  },
  {
    id: 2,
    title: 'Highest-Rated Under $20k',
    vehicle: '2020 Toyota Camry',
    slug: 'toyota-camry-2018',
    score: 'A',
    description: 'Best value in the mid-size sedan class with proven reliability',
    criticsScore: 88,
    ownerScore: 82,
    imageUrl: '/images/vehicles/toyota-camry-2018.jpg',
  },
  {
    id: 3,
    title: 'Biggest Gap: Critics vs Owners',
    vehicle: 'Tesla Model Y',
    slug: 'tesla-model-y-2020',
    score: 'Critics: 80 | Owners: 65',
    description: 'Build quality concerns drive owner scores down despite strong reviews',
    criticsScore: 80,
    ownerScore: 65,
    imageUrl: '/images/vehicles/tesla-model-y-2020.jpg',
  },
  {
    id: 4,
    title: 'Avoid This Generation',
    vehicle: '2018-2020 Jeep Wrangler',
    slug: 'jeep-wrangler-2018',
    score: 'D',
    description: 'Electrical gremlins and transmission issues plague this generation',
    criticsScore: 52,
    ownerScore: 45,
    imageUrl: '/images/vehicles/jeep-wrangler-2018.jpg',
  },
]

export function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0)

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
  }

  const slide = heroSlides[currentSlide]

  return (
    <div className="relative bg-gray-900 text-white overflow-hidden" style={{ height: '600px' }}>
      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src={slide.imageUrl}
          alt={slide.vehicle}
          fill
          className="object-cover opacity-40"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative h-full max-w-[1280px] mx-auto px-6 flex items-center">
        <div className="w-full max-w-2xl">
          <span className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-3 block">
            Data Story #{currentSlide + 1}
          </span>
          <h2 className="text-5xl font-bold mb-4 leading-tight" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
            {slide.title}
          </h2>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl font-bold text-white" style={{ fontFamily: 'Cabinet Grotesk, sans-serif' }}>
              {slide.vehicle}
            </span>
            <span className="px-4 py-1.5 bg-white text-black rounded-full text-base font-bold">
              {slide.score}
            </span>
          </div>
          <p className="text-gray-200 text-lg mb-8 max-w-xl leading-relaxed">
            {slide.description}
          </p>

          {/* Score badges */}
          <div className="flex items-center gap-6 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center">
                <span className="text-xl font-bold text-white">{slide.criticsScore}</span>
              </div>
              <span className="text-sm text-gray-300">Critics</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-xl font-bold text-white">{slide.ownerScore}</span>
              </div>
              <span className="text-sm text-gray-300">Owners</span>
            </div>
          </div>

          <a
            href={`/vehicles/${slide.slug}`}
            className="inline-block px-6 py-3 bg-white text-gray-900 rounded-lg hover:bg-gray-100 font-semibold transition-colors"
          >
            Read Full Review →
          </a>
        </div>

        {/* Navigation */}
        <div className="absolute bottom-8 right-6 flex items-center gap-3">
          <button
            onClick={prevSlide}
            className="w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center transition-all"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex gap-2">
            {heroSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === currentSlide ? 'bg-white w-8' : 'bg-white/40 w-2'
                }`}
              />
            ))}
          </div>
          <button
            onClick={nextSlide}
            className="w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center transition-all"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Slide counter */}
        <div className="absolute top-8 right-6 text-sm text-white/60 font-semibold">
          {currentSlide + 1} / {heroSlides.length}
        </div>
      </div>
    </div>
  )
}
