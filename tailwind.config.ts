import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Primary brand colors (keeping blue/yellow)
        'primary-blue': '#5B7C99',      // Matte slate blue (main brand color)
        'primary-blue-dark': '#4A6578', // Darker shade for hover states
        'accent-yellow': '#FFB800',     // Vibrant yellow for CTAs (primary action color)
        'accent-yellow-dark': '#E6A300', // Darker for hover

        // Mews-inspired dark surfaces
        'obsidian': '#0D0D0D',          // Hero backgrounds, primary dark surfaces
        'graphite': '#3A3A3A',          // Body text on light backgrounds
        'ink': '#1A1A1A',               // Dark surface secondary text
        'pewter': '#6B6B6B',            // Captions, metadata, muted UI

        // Warm neutrals
        'parchment': '#F7F4EF',         // Light-mode content areas
        'sand': '#D4C5B5',              // Neutral borders, dividers
        'terracotta': '#BF8079',        // Warm editorial accents

        // Base colors
        'gray-50': '#F9FAFB',
        'gray-100': '#F3F4F6',
        'gray-200': '#E5E7EB',
        'gray-300': '#D1D5DB',
        'gray-600': '#4B5563',
        'gray-700': '#374151',
        'gray-900': '#111827',

        // Legacy support
        'off-white': '#F9FAFB',
        'cream': '#F3F4F6',
        'black': '#111827',
        'border': 'rgba(0,0,0,0.08)',
        'primary-red': '#FFB800',
        'accent-orange': '#FFB800',
        'accent-orange-dark': '#E6A300',

        // Grade colors
        'grade-a': '#10B981',
        'grade-a-light': '#D1FAE5',
        'grade-b': '#5B7C99',
        'grade-b-light': '#E8EDF3',
        'grade-c': '#FFB800',
        'grade-c-light': '#FFF5DC',
        'grade-d': '#F97316',
        'grade-d-light': '#FFEDD5',
        'grade-f': '#EF4444',
        'grade-f-light': '#FEE2E2',

        // Rating colors
        'rating-gold': '#FFB800',
        'rating-gray': '#E5E7EB',
      },
      borderRadius: {
        'pill': '100px',  // Mews pill shape for buttons/tags
      },
      spacing: {
        '18': '4.5rem',   // 72px
        '22': '5.5rem',   // 88px
        '26': '6.5rem',   // 104px
      },
      letterSpacing: {
        'widest': '0.1em',  // For overlines
      },
      boxShadow: {
        // Remove shadows - Mews uses contrast instead of elevation
        'card': 'none',
        'card-hover': 'none',
        'lg': 'none',
        'xl': 'none',
        'soft': 'none',
      },
      transitionDuration: {
        '200': '200ms',  // Standard Mews transition
      },
      transitionTimingFunction: {
        'mews': 'cubic-bezier(.16, 1, .3, 1)',  // Page reveal easing
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'noise': 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\' opacity=\'0.03\'/%3E%3C/svg%3E")',
      },
    },
  },
  plugins: [],
}
export default config
