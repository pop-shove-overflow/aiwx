import { Suspense } from 'react'
import LocationSearch from '@/components/LocationSearch'
import WeekForecast from '@/components/WeekForecast'

interface PageProps {
  searchParams: Promise<{
    lat?: string
    lon?: string
    name?: string
  }>
}

function ForecastSkeleton() {
  return (
    <div className="w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-5 h-4 w-32 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-2 py-3">
            <div className="h-3 w-6 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-6 w-6 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-4 w-7 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-12 w-1.5 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-4 w-7 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
          </div>
        ))}
      </div>
    </div>
  )
}

function parseCoords(lat: string | undefined, lon: string | undefined) {
  if (!lat || !lon) return null
  const latitude = parseFloat(lat)
  const longitude = parseFloat(lon)
  if (isNaN(latitude) || isNaN(longitude)) return null
  if (latitude < -90 || latitude > 90) return null
  if (longitude < -180 || longitude > 180) return null
  return { latitude, longitude }
}

export default async function Home({ searchParams }: PageProps) {
  const { lat, lon, name } = await searchParams
  const coords = parseCoords(lat, lon)

  return (
    <main className="flex min-h-screen flex-col items-center justify-start bg-zinc-50 px-4 py-16 dark:bg-zinc-950">
      <div className="w-full max-w-lg space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Weather
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Search for a location to see the 7-day forecast.
          </p>
        </div>

        <LocationSearch />

        {coords && (
          <Suspense fallback={<ForecastSkeleton />}>
            <WeekForecast
              latitude={coords.latitude}
              longitude={coords.longitude}
              locationName={name}
            />
          </Suspense>
        )}
      </div>
    </main>
  )
}
