# EU Movies Stremio Addon Design

## Overview

A Stremio addon providing European cinema catalogs (movies and series) fetched from TMDB API. Hosted service where users add the addon URL directly.

## Catalogs

1. **Popular European Movies** - Top movies by popularity from EU countries
2. **Popular European Series** - Top TV shows by popularity from EU countries
3. **New European Movies** - Latest movie releases from EU countries
4. **New European Series** - Latest TV show releases from EU countries

## European Countries

Filtering by production country using top 5 European nations:
- FR (France), DE (Germany), IT (Italy), ES (Spain), GB (United Kingdom)

Expandable to more countries later.

## Architecture

Direct TMDB proxy - fetch from TMDB on each request. No caching layer initially.

### Endpoints

| Route | Purpose |
|-------|---------|
| `/manifest.json` | Addon manifest |
| `/catalog/:type/:id.json` | Paginated catalog listings |
| `/meta/:type/:id.json` | Movie/series metadata |

### File Structure

```
index.ts              # Bun.serve() with routes
lib/
  manifest.ts         # Addon manifest definition
  tmdb.ts             # TMDB API client
  catalog.ts          # Catalog handlers
  meta.ts             # Metadata handlers
  countries.ts        # European country codes
  types.ts            # TypeScript types
```

## TMDB Integration

### Catalog Endpoints

| Catalog | TMDB Endpoint | Key Parameters |
|---------|---------------|----------------|
| Popular Movies | `/discover/movie` | `sort_by=popularity.desc`, `with_origin_country` |
| Popular Series | `/discover/tv` | `sort_by=popularity.desc`, `with_origin_country` |
| New Movies | `/discover/movie` | `sort_by=release_date.desc`, `with_origin_country` |
| New Series | `/discover/tv` | `sort_by=first_air_date.desc`, `with_origin_country` |

### Metadata Endpoints

- `/movie/{id}?append_to_response=credits`
- `/tv/{id}?append_to_response=credits`

## Data Mapping

### MetaPreview (catalog items)

```typescript
{
  id: `tmdb:${id}`,
  type: "movie" | "series",
  name: title,
  poster: `https://image.tmdb.org/t/p/w500${poster_path}`,
  year: release_date.slice(0, 4),
}
```

### Meta (detail pages)

```typescript
{
  id: `tmdb:${id}`,
  type: "movie" | "series",
  name: title,
  poster: `https://image.tmdb.org/t/p/w500${poster_path}`,
  background: `https://image.tmdb.org/t/p/w1280${backdrop_path}`,
  description: overview,
  year: release_date.slice(0, 4),
  runtime: `${runtime} min`,
  genres: genres.map(g => g.name),
  cast: credits.cast.slice(0, 5).map(c => c.name),
  director: credits.crew.find(c => c.job === "Director")?.name,
  imdbRating: vote_average.toFixed(1),
}
```

## Server Configuration

- Port: `process.env.PORT` or 3000
- CORS: `Access-Control-Allow-Origin: *`
- Environment: `TMDB_API_KEY` required

## Pagination

- 20 items per page (Stremio default)
- Skip parameter: 0, 20, 40, etc.

## Error Handling

- TMDB errors: Return empty results
- Invalid routes: 404 with empty metas array
- Missing API key: Server fails to start with clear message
