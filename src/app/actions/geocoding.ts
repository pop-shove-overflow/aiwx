'use server'

export type GeocodingResult = {
  id: number
  name: string
  latitude: number
  longitude: number
  country: string
  country_code: string
  admin1?: string
  admin2?: string
}

type PhotonFeature = {
  geometry: { coordinates: [number, number] }
  properties: {
    osm_id: number
    name: string
    country: string
    countrycode: string
    state?: string
    county?: string
  }
}

type NominatimResult = {
  place_id: number
  lat: string
  lon: string
  address: {
    postcode?: string
    city?: string
    town?: string
    village?: string
    suburb?: string
    hamlet?: string
    county?: string
    state?: string
    country?: string
    country_code?: string
  }
}

const US_ZIP_RE = /^\d{5}$/

function nominatimPlaceName(address: NominatimResult['address']): string {
  return (
    address.village ??
    address.town ??
    address.suburb ??
    address.hamlet ??
    address.city ??
    address.county ??
    address.postcode ??
    'Unknown'
  )
}

async function searchByZip(zip: string): Promise<GeocodingResult[]> {
  const params = new URLSearchParams({
    postalcode: zip,
    countrycodes: 'us',
    format: 'json',
    addressdetails: '1',
    limit: '5',
  })

  let res: Response
  try {
    res = await fetch(
      `https://nominatim.openstreetmap.org/search?${params}`,
      {
        next: { revalidate: 3600 },
        headers: { 'User-Agent': 'aiwx-weather-app' },
      },
    )
  } catch {
    return []
  }

  if (!res.ok) return []

  const results: NominatimResult[] = await res.json()

  return results.map(r => ({
    id: r.place_id,
    name: nominatimPlaceName(r.address),
    latitude: parseFloat(r.lat),
    longitude: parseFloat(r.lon),
    country: r.address.country ?? 'United States',
    country_code: (r.address.country_code ?? 'us').toUpperCase(),
    admin1: r.address.state,
    admin2: r.address.county,
  }))
}

async function searchByName(query: string): Promise<GeocodingResult[]> {
  const params = new URLSearchParams({ q: query, limit: '8', lang: 'en' })

  let res: Response
  try {
    res = await fetch(`https://photon.komoot.io/api/?${params}`, { next: { revalidate: 3600 } })
  } catch {
    return []
  }

  if (!res.ok) return []

  const data: { features: PhotonFeature[] } = await res.json()

  return (data.features ?? []).map(f => ({
    id: f.properties.osm_id,
    name: f.properties.name,
    latitude: f.geometry.coordinates[1],
    longitude: f.geometry.coordinates[0],
    country: f.properties.country,
    country_code: f.properties.countrycode,
    admin1: f.properties.state,
    admin2: f.properties.county,
  }))
}

export async function searchLocations(query: string): Promise<GeocodingResult[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []

  if (US_ZIP_RE.test(trimmed)) return searchByZip(trimmed)

  return searchByName(trimmed)
}
