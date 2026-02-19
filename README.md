# aiwx

A 7-day weather forecast app built with Next.js App Router, React Server Components, and TypeScript.

## Features

- Location search with autocomplete, supporting city names and US ZIP codes
- 7-day forecast displayed as a column-per-day grid with high/low temperatures and a visual temperature range bar
- All data fetching runs server-side — no API keys exposed to the browser

## Data Sources

| Source | Used for | Free | API key |
|--------|----------|------|---------|
| [Photon (Komoot)](https://photon.komoot.io) | City/place name autocomplete | Yes | No |
| [Nominatim (OpenStreetMap)](https://nominatim.openstreetmap.org) | US ZIP code lookup | Yes | No |
| [Open-Meteo](https://open-meteo.com) | 7-day weather forecast | Yes | No |

## Stack

- [Next.js 16](https://nextjs.org) — App Router, React Server Components, Server Actions
- [React 19](https://react.dev)
- [TypeScript 5](https://www.typescriptlang.org)
- [Tailwind CSS 4](https://tailwindcss.com)

## Getting Started

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.