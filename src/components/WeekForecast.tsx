import { getWeatherInfo } from '@/lib/weather-codes'

interface WeekForecastProps {
  latitude: number
  longitude: number
  locationName?: string
}

type ForecastDay = {
  date: string
  weatherCode: number
  high: number
  low: number
  precipitationProbability: number
}

async function fetchForecast(
  latitude: number,
  longitude: number,
): Promise<ForecastDay[]> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    forecast_days: '7',
    timezone: 'auto',
    temperature_unit: 'fahrenheit',
  })

  let res: Response
  try {
    res = await fetch(
      `https://api.open-meteo.com/v1/forecast?${params}`,
      { next: { revalidate: 1800 } },
    )
  } catch {
    throw new Error('Network error — unable to reach the forecast service')
  }

  if (!res.ok) throw new Error(`Forecast request failed (${res.status})`)

  const data = await res.json()
  const { time, weather_code, temperature_2m_max, temperature_2m_min, precipitation_probability_max } = data.daily

  return (time as string[]).map((date, i) => ({
    date,
    weatherCode: weather_code[i] as number,
    high: Math.round(temperature_2m_max[i] as number),
    low: Math.round(temperature_2m_min[i] as number),
    precipitationProbability: precipitation_probability_max[i] as number,
  }))
}

function dayLabel(dateStr: string, index: number): string {
  if (index === 0) return 'Today'
  return new Intl.DateTimeFormat('en', { weekday: 'short' }).format(
    new Date(`${dateStr}T12:00:00`),
  )
}

function dateLabel(dateStr: string): string {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(
    new Date(`${dateStr}T12:00:00`),
  )
}

function ForecastError({ message }: { message: string }) {
  return (
    <div className="flex w-full items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950/40">
      <span className="text-xl" role="img" aria-label="Error">⚠️</span>
      <p className="text-sm text-red-700 dark:text-red-400">{message}</p>
    </div>
  )
}

export default async function WeekForecast({
  latitude,
  longitude,
  locationName,
}: WeekForecastProps) {
  let days: ForecastDay[]
  try {
    days = await fetchForecast(latitude, longitude)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to load forecast'
    return <ForecastError message={message} />
  }

  const weekMin = Math.min(...days.map(d => d.low))
  const weekMax = Math.max(...days.map(d => d.high))
  const weekRange = weekMax - weekMin || 1 // guard division by zero

  return (
    <div className="w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      {locationName && (
        <p className="mb-5 text-sm font-medium text-zinc-500 dark:text-zinc-400">
          {locationName}
        </p>
      )}

      <div className="grid grid-cols-7 gap-1">
        {days.map((day, i) => {
          const { label: conditionLabel, emoji } = getWeatherInfo(day.weatherCode)

          // Bar geometry — proportional within the week's full range
          const barTrackPx = 48
          const barTopPct = ((weekMax - day.high) / weekRange) * 100
          const barHeightPct = ((day.high - day.low) / weekRange) * 100

          return (
            <div
              key={day.date}
              className={[
                'flex flex-col items-center gap-1.5 rounded-xl px-1 py-3 transition-colors',
                i === 0
                  ? 'bg-zinc-50 dark:bg-zinc-800/60'
                  : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40',
              ].join(' ')}
            >
              {/* Day label */}
              <span
                className={[
                  'text-xs font-semibold',
                  i === 0
                    ? 'text-zinc-900 dark:text-zinc-100'
                    : 'text-zinc-500 dark:text-zinc-400',
                ].join(' ')}
              >
                {dayLabel(day.date, i)}
              </span>

              {/* Date */}
              <span className="text-xs text-zinc-400 dark:text-zinc-500">
                {dateLabel(day.date)}
              </span>

              {/* Weather icon */}
              <span
                className="text-xl leading-none"
                role="img"
                aria-label={conditionLabel}
                title={conditionLabel}
              >
                {emoji}
              </span>

              {/* High temp */}
              <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {day.high}°F
              </span>

              {/* Temperature range bar */}
              <div
                className="relative w-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800"
                style={{ height: barTrackPx }}
                aria-hidden
              >
                <div
                  className="absolute inset-x-0 rounded-full bg-gradient-to-b from-amber-400 to-sky-400"
                  style={{
                    top: `${barTopPct}%`,
                    height: `${barHeightPct}%`,
                  }}
                />
              </div>

              {/* Low temp */}
              <span className="text-sm text-zinc-400 dark:text-zinc-500">
                {day.low}°F
              </span>

              {/* Precipitation probability */}
              <span
                className="text-xs text-sky-500 dark:text-sky-400"
                title="Precipitation probability"
              >
                💧{day.precipitationProbability}%
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
