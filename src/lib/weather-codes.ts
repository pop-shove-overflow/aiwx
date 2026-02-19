export type WeatherCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'overcast'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'showers'
  | 'thunderstorm'

const CODE_MAP: Record<number, { label: string; category: WeatherCategory }> = {
  0:  { label: 'Clear sky',                   category: 'clear' },
  1:  { label: 'Mainly clear',                category: 'clear' },
  2:  { label: 'Partly cloudy',               category: 'partly-cloudy' },
  3:  { label: 'Overcast',                    category: 'overcast' },
  45: { label: 'Fog',                         category: 'fog' },
  48: { label: 'Depositing rime fog',         category: 'fog' },
  51: { label: 'Light drizzle',               category: 'drizzle' },
  53: { label: 'Drizzle',                     category: 'drizzle' },
  55: { label: 'Heavy drizzle',               category: 'drizzle' },
  61: { label: 'Light rain',                  category: 'rain' },
  63: { label: 'Rain',                        category: 'rain' },
  65: { label: 'Heavy rain',                  category: 'rain' },
  71: { label: 'Light snow',                  category: 'snow' },
  73: { label: 'Snow',                        category: 'snow' },
  75: { label: 'Heavy snow',                  category: 'snow' },
  77: { label: 'Snow grains',                 category: 'snow' },
  80: { label: 'Light showers',               category: 'showers' },
  81: { label: 'Showers',                     category: 'showers' },
  82: { label: 'Violent showers',             category: 'showers' },
  85: { label: 'Snow showers',                category: 'snow' },
  86: { label: 'Heavy snow showers',          category: 'snow' },
  95: { label: 'Thunderstorm',               category: 'thunderstorm' },
  96: { label: 'Thunderstorm w/ hail',       category: 'thunderstorm' },
  99: { label: 'Thunderstorm w/ heavy hail', category: 'thunderstorm' },
}

const CATEGORY_EMOJI: Record<WeatherCategory, string> = {
  'clear':         '☀️',
  'partly-cloudy': '⛅',
  'overcast':      '☁️',
  'fog':           '🌫️',
  'drizzle':       '🌦️',
  'rain':          '🌧️',
  'snow':          '❄️',
  'showers':       '🌦️',
  'thunderstorm':  '⛈️',
}

export function getWeatherInfo(code: number): { label: string; emoji: string } {
  const entry = CODE_MAP[code] ?? { label: 'Unknown', category: 'overcast' as WeatherCategory }
  return { label: entry.label, emoji: CATEGORY_EMOJI[entry.category] }
}
