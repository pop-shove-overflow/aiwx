'use client'

import { useCallback, useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { searchLocations, type GeocodingResult } from '@/app/actions/geocoding'

export type { GeocodingResult }

interface LocationSearchProps {
  onSelect?: (location: GeocodingResult) => void
  placeholder?: string
}

export default function LocationSearch({
  onSelect,
  placeholder = 'Search for a city...',
}: LocationSearchProps) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeocodingResult[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [noResults, setNoResults] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [isPending, startTransition] = useTransition()

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const search = useCallback((value: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      startTransition(async () => {
        const data = await searchLocations(value)
        setResults(data)
        setIsOpen(data.length > 0)
        setNoResults(data.length === 0)
        setActiveIndex(-1)
      })
    }, 300)
  }, [])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value
    setQuery(value)
    if (value.trim().length >= 2) {
      search(value)
    } else {
      setResults([])
      setIsOpen(false)
      setNoResults(false)
    }
  }

  function handleSelect(location: GeocodingResult) {
    const label = [location.name, location.admin1, location.country]
      .filter(Boolean)
      .join(', ')
    setQuery(label)
    setResults([])
    setIsOpen(false)

    const params = new URLSearchParams({
      lat: String(location.latitude),
      lon: String(location.longitude),
      name: label,
    })
    router.push(`?${params}`)

    onSelect?.(location)
    inputRef.current?.blur()
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen) return
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActiveIndex(i => Math.min(i + 1, results.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActiveIndex(i => Math.max(i - 1, -1))
        break
      case 'Enter':
        e.preventDefault()
        if (activeIndex >= 0) handleSelect(results[activeIndex])
        break
      case 'Escape':
        setIsOpen(false)
        setActiveIndex(-1)
        break
    }
  }

  // Close on outside click
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  // Cleanup debounce on unmount
  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current) }, [])

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      {/* Input */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls="location-listbox"
          aria-activedescendant={activeIndex >= 0 ? `location-option-${activeIndex}` : undefined}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={e => { e.currentTarget.select(); results.length > 0 && setIsOpen(true) }}
          placeholder={placeholder}
          className="w-full rounded-xl border border-zinc-200 bg-white py-3 pl-10 pr-4 text-sm text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-800"
        />

        {/* Search / spinner icon */}
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
          {isPending ? (
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
              <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
            </svg>
          )}
        </span>
      </div>

      {/* No results message */}
      {noResults && !isPending && (
        <p className="mt-1.5 px-1 text-xs text-zinc-400 dark:text-zinc-500">
          No locations found for &ldquo;{query}&rdquo;
        </p>
      )}

      {/* Dropdown */}
      {isOpen && (
        <ul
          id="location-listbox"
          role="listbox"
          aria-label="Location suggestions"
          className="absolute z-10 mt-1.5 w-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
        >
          {results.map((location, i) => (
            <li
              key={location.id}
              id={`location-option-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              onPointerDown={e => { e.preventDefault(); handleSelect(location) }}
              onPointerEnter={() => setActiveIndex(i)}
              className={[
                'flex cursor-pointer items-center justify-between px-4 py-2.5 text-sm transition-colors',
                i !== 0 && 'border-t border-zinc-100 dark:border-zinc-800',
                i === activeIndex
                  ? 'bg-zinc-100 dark:bg-zinc-800'
                  : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/60',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                  {location.name}
                </span>
                {(location.admin1 || location.admin2) && (
                  <span className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {[location.admin2, location.admin1].filter(Boolean).join(', ')}
                  </span>
                )}
              </div>
              <span className="ml-4 shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                {location.country_code}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
