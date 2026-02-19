import type { NextConfig } from 'next'

const csp = [
  "default-src 'self'",
  // Next.js requires unsafe-inline for its runtime scripts
  "script-src 'self' 'unsafe-inline'",
  // Tailwind v4 generates inline styles
  "style-src 'self' 'unsafe-inline'",
  // Fonts served from the same origin (Geist via next/font)
  "font-src 'self'",
  // Only allow fetches to our two external APIs
  "connect-src 'self' https://photon.komoot.io https://api.open-meteo.com",
  "img-src 'self' data: blob:",
  "frame-ancestors 'none'",
].join('; ')

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ]
  },
}

export default nextConfig
