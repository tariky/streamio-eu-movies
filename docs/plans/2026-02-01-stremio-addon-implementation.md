# EU Movies Stremio Addon Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a Stremio addon that serves European cinema catalogs and metadata from TMDB API.

**Architecture:** Single Bun HTTP server implementing Stremio addon protocol. Direct TMDB proxy with no caching. Four catalogs (popular/new movies/series) filtered by top 5 European countries.

**Tech Stack:** Bun, TypeScript, TMDB API v3

---

### Task 1: TypeScript Types

**Files:**
- Create: `lib/types.ts`
- Test: `lib/types.test.ts`

**Step 1: Write the type definitions**

```typescript
// lib/types.ts

// Stremio types
export interface StremioManifest {
  id: string;
  version: string;
  name: string;
  description: string;
  resources: string[];
  types: string[];
  catalogs: StremioCatalog[];
}

export interface StremioCatalog {
  type: string;
  id: string;
  name: string;
  extra?: { name: string; isRequired?: boolean }[];
}

export interface StremioMetaPreview {
  id: string;
  type: string;
  name: string;
  poster?: string;
  year?: string;
}

export interface StremioMeta extends StremioMetaPreview {
  background?: string;
  description?: string;
  runtime?: string;
  genres?: string[];
  cast?: string[];
  director?: string[];
  imdbRating?: string;
}

// TMDB types
export interface TMDBMovie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date: string;
  runtime: number;
  vote_average: number;
  genres: { id: number; name: string }[];
  credits?: {
    cast: { name: string }[];
    crew: { job: string; name: string }[];
  };
}

export interface TMDBSeries {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  first_air_date: string;
  episode_run_time: number[];
  vote_average: number;
  genres: { id: number; name: string }[];
  credits?: {
    cast: { name: string }[];
    crew: { job: string; name: string }[];
  };
}

export interface TMDBDiscoverResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}
```

**Step 2: Write a simple type test**

```typescript
// lib/types.test.ts
import { test, expect } from "bun:test";
import type { StremioManifest, StremioMetaPreview } from "./types";

test("StremioManifest type is valid", () => {
  const manifest: StremioManifest = {
    id: "test",
    version: "1.0.0",
    name: "Test",
    description: "Test addon",
    resources: ["catalog"],
    types: ["movie"],
    catalogs: [],
  };
  expect(manifest.id).toBe("test");
});

test("StremioMetaPreview type is valid", () => {
  const meta: StremioMetaPreview = {
    id: "tmdb:123",
    type: "movie",
    name: "Test Movie",
    poster: "https://image.tmdb.org/t/p/w500/test.jpg",
    year: "2024",
  };
  expect(meta.id).toBe("tmdb:123");
});
```

**Step 3: Run tests to verify they pass**

Run: `bun test lib/types.test.ts`
Expected: PASS

**Step 4: Commit**

```bash
git add lib/types.ts lib/types.test.ts
git commit -m "feat: add TypeScript types for Stremio and TMDB"
```

---

### Task 2: European Countries Configuration

**Files:**
- Create: `lib/countries.ts`
- Test: `lib/countries.test.ts`

**Step 1: Write the failing test**

```typescript
// lib/countries.test.ts
import { test, expect } from "bun:test";
import { EU_COUNTRIES, getCountriesParam } from "./countries";

test("EU_COUNTRIES contains top 5 European countries", () => {
  expect(EU_COUNTRIES).toContain("FR");
  expect(EU_COUNTRIES).toContain("DE");
  expect(EU_COUNTRIES).toContain("IT");
  expect(EU_COUNTRIES).toContain("ES");
  expect(EU_COUNTRIES).toContain("GB");
  expect(EU_COUNTRIES.length).toBe(5);
});

test("getCountriesParam returns pipe-separated string", () => {
  expect(getCountriesParam()).toBe("FR|DE|IT|ES|GB");
});
```

**Step 2: Run test to verify it fails**

Run: `bun test lib/countries.test.ts`
Expected: FAIL with "Cannot find module"

**Step 3: Write the implementation**

```typescript
// lib/countries.ts

export const EU_COUNTRIES = ["FR", "DE", "IT", "ES", "GB"] as const;

export type EUCountry = (typeof EU_COUNTRIES)[number];

export function getCountriesParam(): string {
  return EU_COUNTRIES.join("|");
}
```

**Step 4: Run test to verify it passes**

Run: `bun test lib/countries.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add lib/countries.ts lib/countries.test.ts
git commit -m "feat: add European countries configuration"
```

---

### Task 3: Addon Manifest

**Files:**
- Create: `lib/manifest.ts`
- Test: `lib/manifest.test.ts`

**Step 1: Write the failing test**

```typescript
// lib/manifest.test.ts
import { test, expect } from "bun:test";
import { manifest } from "./manifest";

test("manifest has correct id and version", () => {
  expect(manifest.id).toBe("community.eu-movies");
  expect(manifest.version).toBe("1.0.0");
});

test("manifest declares 4 catalogs", () => {
  expect(manifest.catalogs.length).toBe(4);
  const ids = manifest.catalogs.map((c) => c.id);
  expect(ids).toContain("eu-popular-movies");
  expect(ids).toContain("eu-popular-series");
  expect(ids).toContain("eu-new-movies");
  expect(ids).toContain("eu-new-series");
});

test("manifest supports movie and series types", () => {
  expect(manifest.types).toContain("movie");
  expect(manifest.types).toContain("series");
});

test("manifest declares catalog and meta resources", () => {
  expect(manifest.resources).toContain("catalog");
  expect(manifest.resources).toContain("meta");
});

test("catalogs support skip extra for pagination", () => {
  manifest.catalogs.forEach((catalog) => {
    expect(catalog.extra).toContainEqual({ name: "skip" });
  });
});
```

**Step 2: Run test to verify it fails**

Run: `bun test lib/manifest.test.ts`
Expected: FAIL with "Cannot find module"

**Step 3: Write the implementation**

```typescript
// lib/manifest.ts
import type { StremioManifest } from "./types";

export const manifest: StremioManifest = {
  id: "community.eu-movies",
  version: "1.0.0",
  name: "EU Movies",
  description: "European cinema - popular and new releases from France, Germany, Italy, Spain, and UK",
  resources: ["catalog", "meta"],
  types: ["movie", "series"],
  catalogs: [
    {
      type: "movie",
      id: "eu-popular-movies",
      name: "Popular European Movies",
      extra: [{ name: "skip" }],
    },
    {
      type: "series",
      id: "eu-popular-series",
      name: "Popular European Series",
      extra: [{ name: "skip" }],
    },
    {
      type: "movie",
      id: "eu-new-movies",
      name: "New European Movies",
      extra: [{ name: "skip" }],
    },
    {
      type: "series",
      id: "eu-new-series",
      name: "New European Series",
      extra: [{ name: "skip" }],
    },
  ],
};
```

**Step 4: Run test to verify it passes**

Run: `bun test lib/manifest.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add lib/manifest.ts lib/manifest.test.ts
git commit -m "feat: add Stremio addon manifest"
```

---

### Task 4: TMDB API Client

**Files:**
- Create: `lib/tmdb.ts`
- Test: `lib/tmdb.test.ts`

**Step 1: Write the failing test**

```typescript
// lib/tmdb.test.ts
import { test, expect, mock, beforeEach } from "bun:test";
import { TMDBClient } from "./tmdb";

const mockFetch = mock(() => Promise.resolve(new Response()));

beforeEach(() => {
  mockFetch.mockClear();
});

test("TMDBClient throws if no API key", () => {
  expect(() => new TMDBClient("")).toThrow("TMDB_API_KEY is required");
});

test("TMDBClient constructs with API key", () => {
  const client = new TMDBClient("test-key");
  expect(client).toBeDefined();
});

test("discoverMovies calls correct endpoint", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = mock(() =>
    Promise.resolve(
      new Response(JSON.stringify({ page: 1, results: [], total_pages: 1, total_results: 0 }))
    )
  );

  const client = new TMDBClient("test-key");
  await client.discoverMovies({ sortBy: "popularity.desc", page: 1 });

  expect(globalThis.fetch).toHaveBeenCalled();
  const callUrl = (globalThis.fetch as any).mock.calls[0][0] as string;
  expect(callUrl).toContain("/discover/movie");
  expect(callUrl).toContain("api_key=test-key");
  expect(callUrl).toContain("sort_by=popularity.desc");

  globalThis.fetch = originalFetch;
});

test("discoverSeries calls correct endpoint", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = mock(() =>
    Promise.resolve(
      new Response(JSON.stringify({ page: 1, results: [], total_pages: 1, total_results: 0 }))
    )
  );

  const client = new TMDBClient("test-key");
  await client.discoverSeries({ sortBy: "popularity.desc", page: 1 });

  const callUrl = (globalThis.fetch as any).mock.calls[0][0] as string;
  expect(callUrl).toContain("/discover/tv");

  globalThis.fetch = originalFetch;
});

test("getMovie calls correct endpoint", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = mock(() =>
    Promise.resolve(
      new Response(JSON.stringify({ id: 123, title: "Test" }))
    )
  );

  const client = new TMDBClient("test-key");
  await client.getMovie(123);

  const callUrl = (globalThis.fetch as any).mock.calls[0][0] as string;
  expect(callUrl).toContain("/movie/123");
  expect(callUrl).toContain("append_to_response=credits");

  globalThis.fetch = originalFetch;
});

test("getSeries calls correct endpoint", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = mock(() =>
    Promise.resolve(
      new Response(JSON.stringify({ id: 123, name: "Test" }))
    )
  );

  const client = new TMDBClient("test-key");
  await client.getSeries(123);

  const callUrl = (globalThis.fetch as any).mock.calls[0][0] as string;
  expect(callUrl).toContain("/tv/123");
  expect(callUrl).toContain("append_to_response=credits");

  globalThis.fetch = originalFetch;
});
```

**Step 2: Run test to verify it fails**

Run: `bun test lib/tmdb.test.ts`
Expected: FAIL with "Cannot find module"

**Step 3: Write the implementation**

```typescript
// lib/tmdb.ts
import type { TMDBMovie, TMDBSeries, TMDBDiscoverResponse } from "./types";
import { getCountriesParam } from "./countries";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

interface DiscoverOptions {
  sortBy: string;
  page: number;
  releaseDateLte?: string;
}

export class TMDBClient {
  private apiKey: string;

  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error("TMDB_API_KEY is required");
    }
    this.apiKey = apiKey;
  }

  private buildUrl(path: string, params: Record<string, string | number> = {}): string {
    const url = new URL(`${TMDB_BASE_URL}${path}`);
    url.searchParams.set("api_key", this.apiKey);
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, String(value));
    });
    return url.toString();
  }

  async discoverMovies(options: DiscoverOptions): Promise<TMDBDiscoverResponse<TMDBMovie>> {
    const params: Record<string, string | number> = {
      sort_by: options.sortBy,
      page: options.page,
      with_origin_country: getCountriesParam(),
    };
    if (options.releaseDateLte) {
      params["release_date.lte"] = options.releaseDateLte;
    }
    const url = this.buildUrl("/discover/movie", params);
    const response = await fetch(url);
    return response.json();
  }

  async discoverSeries(options: DiscoverOptions): Promise<TMDBDiscoverResponse<TMDBSeries>> {
    const params: Record<string, string | number> = {
      sort_by: options.sortBy,
      page: options.page,
      with_origin_country: getCountriesParam(),
    };
    if (options.releaseDateLte) {
      params["first_air_date.lte"] = options.releaseDateLte;
    }
    const url = this.buildUrl("/discover/tv", params);
    const response = await fetch(url);
    return response.json();
  }

  async getMovie(id: number): Promise<TMDBMovie> {
    const url = this.buildUrl(`/movie/${id}`, { append_to_response: "credits" });
    const response = await fetch(url);
    return response.json();
  }

  async getSeries(id: number): Promise<TMDBSeries> {
    const url = this.buildUrl(`/tv/${id}`, { append_to_response: "credits" });
    const response = await fetch(url);
    return response.json();
  }
}
```

**Step 4: Run test to verify it passes**

Run: `bun test lib/tmdb.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add lib/tmdb.ts lib/tmdb.test.ts
git commit -m "feat: add TMDB API client"
```

---

### Task 5: Catalog Handler

**Files:**
- Create: `lib/catalog.ts`
- Test: `lib/catalog.test.ts`

**Step 1: Write the failing test**

```typescript
// lib/catalog.test.ts
import { test, expect, mock } from "bun:test";
import { getCatalog, movieToMetaPreview, seriesToMetaPreview } from "./catalog";
import type { TMDBMovie, TMDBSeries } from "./types";

test("movieToMetaPreview maps TMDB movie to Stremio format", () => {
  const movie: TMDBMovie = {
    id: 123,
    title: "Test Movie",
    poster_path: "/poster.jpg",
    backdrop_path: "/backdrop.jpg",
    overview: "A test movie",
    release_date: "2024-05-15",
    runtime: 120,
    vote_average: 7.5,
    genres: [],
  };

  const preview = movieToMetaPreview(movie);

  expect(preview.id).toBe("tmdb:123");
  expect(preview.type).toBe("movie");
  expect(preview.name).toBe("Test Movie");
  expect(preview.poster).toBe("https://image.tmdb.org/t/p/w500/poster.jpg");
  expect(preview.year).toBe("2024");
});

test("seriesToMetaPreview maps TMDB series to Stremio format", () => {
  const series: TMDBSeries = {
    id: 456,
    name: "Test Series",
    poster_path: "/poster.jpg",
    backdrop_path: "/backdrop.jpg",
    overview: "A test series",
    first_air_date: "2023-10-20",
    episode_run_time: [45],
    vote_average: 8.0,
    genres: [],
  };

  const preview = seriesToMetaPreview(series);

  expect(preview.id).toBe("tmdb:456");
  expect(preview.type).toBe("series");
  expect(preview.name).toBe("Test Series");
  expect(preview.poster).toBe("https://image.tmdb.org/t/p/w500/poster.jpg");
  expect(preview.year).toBe("2023");
});

test("movieToMetaPreview handles missing poster", () => {
  const movie: TMDBMovie = {
    id: 123,
    title: "Test Movie",
    poster_path: null,
    backdrop_path: null,
    overview: "",
    release_date: "",
    runtime: 0,
    vote_average: 0,
    genres: [],
  };

  const preview = movieToMetaPreview(movie);
  expect(preview.poster).toBeUndefined();
  expect(preview.year).toBeUndefined();
});

test("getCatalog returns correct catalog config", () => {
  const popularMovies = getCatalog("eu-popular-movies");
  expect(popularMovies?.type).toBe("movie");
  expect(popularMovies?.sortBy).toBe("popularity.desc");
  expect(popularMovies?.isNew).toBe(false);

  const newSeries = getCatalog("eu-new-series");
  expect(newSeries?.type).toBe("series");
  expect(newSeries?.sortBy).toBe("first_air_date.desc");
  expect(newSeries?.isNew).toBe(true);

  const unknown = getCatalog("unknown");
  expect(unknown).toBeUndefined();
});
```

**Step 2: Run test to verify it fails**

Run: `bun test lib/catalog.test.ts`
Expected: FAIL with "Cannot find module"

**Step 3: Write the implementation**

```typescript
// lib/catalog.ts
import type { TMDBMovie, TMDBSeries, StremioMetaPreview } from "./types";

const POSTER_BASE = "https://image.tmdb.org/t/p/w500";

interface CatalogConfig {
  type: "movie" | "series";
  sortBy: string;
  isNew: boolean;
}

const CATALOGS: Record<string, CatalogConfig> = {
  "eu-popular-movies": { type: "movie", sortBy: "popularity.desc", isNew: false },
  "eu-popular-series": { type: "series", sortBy: "popularity.desc", isNew: false },
  "eu-new-movies": { type: "movie", sortBy: "release_date.desc", isNew: true },
  "eu-new-series": { type: "series", sortBy: "first_air_date.desc", isNew: true },
};

export function getCatalog(id: string): CatalogConfig | undefined {
  return CATALOGS[id];
}

export function movieToMetaPreview(movie: TMDBMovie): StremioMetaPreview {
  return {
    id: `tmdb:${movie.id}`,
    type: "movie",
    name: movie.title,
    poster: movie.poster_path ? `${POSTER_BASE}${movie.poster_path}` : undefined,
    year: movie.release_date ? movie.release_date.slice(0, 4) : undefined,
  };
}

export function seriesToMetaPreview(series: TMDBSeries): StremioMetaPreview {
  return {
    id: `tmdb:${series.id}`,
    type: "series",
    name: series.name,
    poster: series.poster_path ? `${POSTER_BASE}${series.poster_path}` : undefined,
    year: series.first_air_date ? series.first_air_date.slice(0, 4) : undefined,
  };
}
```

**Step 4: Run test to verify it passes**

Run: `bun test lib/catalog.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add lib/catalog.ts lib/catalog.test.ts
git commit -m "feat: add catalog configuration and mappers"
```

---

### Task 6: Meta Handler

**Files:**
- Create: `lib/meta.ts`
- Test: `lib/meta.test.ts`

**Step 1: Write the failing test**

```typescript
// lib/meta.test.ts
import { test, expect } from "bun:test";
import { movieToMeta, seriesToMeta } from "./meta";
import type { TMDBMovie, TMDBSeries } from "./types";

test("movieToMeta maps full TMDB movie to Stremio meta", () => {
  const movie: TMDBMovie = {
    id: 123,
    title: "Test Movie",
    poster_path: "/poster.jpg",
    backdrop_path: "/backdrop.jpg",
    overview: "A great test movie",
    release_date: "2024-05-15",
    runtime: 120,
    vote_average: 7.5,
    genres: [{ id: 1, name: "Drama" }, { id: 2, name: "Comedy" }],
    credits: {
      cast: [{ name: "Actor One" }, { name: "Actor Two" }, { name: "Actor Three" }],
      crew: [{ job: "Director", name: "Jane Director" }, { job: "Producer", name: "Joe Producer" }],
    },
  };

  const meta = movieToMeta(movie);

  expect(meta.id).toBe("tmdb:123");
  expect(meta.type).toBe("movie");
  expect(meta.name).toBe("Test Movie");
  expect(meta.poster).toBe("https://image.tmdb.org/t/p/w500/poster.jpg");
  expect(meta.background).toBe("https://image.tmdb.org/t/p/w1280/backdrop.jpg");
  expect(meta.description).toBe("A great test movie");
  expect(meta.year).toBe("2024");
  expect(meta.runtime).toBe("120 min");
  expect(meta.genres).toEqual(["Drama", "Comedy"]);
  expect(meta.cast).toEqual(["Actor One", "Actor Two", "Actor Three"]);
  expect(meta.director).toEqual(["Jane Director"]);
  expect(meta.imdbRating).toBe("7.5");
});

test("seriesToMeta maps full TMDB series to Stremio meta", () => {
  const series: TMDBSeries = {
    id: 456,
    name: "Test Series",
    poster_path: "/poster.jpg",
    backdrop_path: "/backdrop.jpg",
    overview: "A great test series",
    first_air_date: "2023-10-20",
    episode_run_time: [45, 50],
    vote_average: 8.2,
    genres: [{ id: 1, name: "Thriller" }],
    credits: {
      cast: [{ name: "Star One" }],
      crew: [],
    },
  };

  const meta = seriesToMeta(series);

  expect(meta.id).toBe("tmdb:456");
  expect(meta.type).toBe("series");
  expect(meta.name).toBe("Test Series");
  expect(meta.year).toBe("2023");
  expect(meta.runtime).toBe("45 min");
  expect(meta.genres).toEqual(["Thriller"]);
  expect(meta.cast).toEqual(["Star One"]);
  expect(meta.imdbRating).toBe("8.2");
});

test("movieToMeta handles missing optional fields", () => {
  const movie: TMDBMovie = {
    id: 123,
    title: "Minimal Movie",
    poster_path: null,
    backdrop_path: null,
    overview: "",
    release_date: "",
    runtime: 0,
    vote_average: 0,
    genres: [],
  };

  const meta = movieToMeta(movie);

  expect(meta.poster).toBeUndefined();
  expect(meta.background).toBeUndefined();
  expect(meta.year).toBeUndefined();
  expect(meta.director).toEqual([]);
  expect(meta.cast).toEqual([]);
});
```

**Step 2: Run test to verify it fails**

Run: `bun test lib/meta.test.ts`
Expected: FAIL with "Cannot find module"

**Step 3: Write the implementation**

```typescript
// lib/meta.ts
import type { TMDBMovie, TMDBSeries, StremioMeta } from "./types";

const POSTER_BASE = "https://image.tmdb.org/t/p/w500";
const BACKDROP_BASE = "https://image.tmdb.org/t/p/w1280";

export function movieToMeta(movie: TMDBMovie): StremioMeta {
  const directors = movie.credits?.crew
    .filter((c) => c.job === "Director")
    .map((c) => c.name) ?? [];

  return {
    id: `tmdb:${movie.id}`,
    type: "movie",
    name: movie.title,
    poster: movie.poster_path ? `${POSTER_BASE}${movie.poster_path}` : undefined,
    background: movie.backdrop_path ? `${BACKDROP_BASE}${movie.backdrop_path}` : undefined,
    description: movie.overview || undefined,
    year: movie.release_date ? movie.release_date.slice(0, 4) : undefined,
    runtime: movie.runtime ? `${movie.runtime} min` : undefined,
    genres: movie.genres.map((g) => g.name),
    cast: movie.credits?.cast.slice(0, 5).map((c) => c.name) ?? [],
    director: directors,
    imdbRating: movie.vote_average ? movie.vote_average.toFixed(1) : undefined,
  };
}

export function seriesToMeta(series: TMDBSeries): StremioMeta {
  const runtime = series.episode_run_time?.[0];

  return {
    id: `tmdb:${series.id}`,
    type: "series",
    name: series.name,
    poster: series.poster_path ? `${POSTER_BASE}${series.poster_path}` : undefined,
    background: series.backdrop_path ? `${BACKDROP_BASE}${series.backdrop_path}` : undefined,
    description: series.overview || undefined,
    year: series.first_air_date ? series.first_air_date.slice(0, 4) : undefined,
    runtime: runtime ? `${runtime} min` : undefined,
    genres: series.genres.map((g) => g.name),
    cast: series.credits?.cast.slice(0, 5).map((c) => c.name) ?? [],
    director: [],
    imdbRating: series.vote_average ? series.vote_average.toFixed(1) : undefined,
  };
}
```

**Step 4: Run test to verify it passes**

Run: `bun test lib/meta.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add lib/meta.ts lib/meta.test.ts
git commit -m "feat: add metadata mappers"
```

---

### Task 7: HTTP Server

**Files:**
- Modify: `index.ts`
- Test: `index.test.ts`

**Step 1: Write the failing test**

```typescript
// index.test.ts
import { test, expect, beforeAll, afterAll } from "bun:test";

let server: { stop: () => void };
const PORT = 3456;

beforeAll(async () => {
  process.env.TMDB_API_KEY = "test-key";
  process.env.PORT = String(PORT);
  // Dynamic import to pick up env vars
  const module = await import("./index");
  server = module.server;
});

afterAll(() => {
  server?.stop();
});

test("GET /manifest.json returns valid manifest", async () => {
  const res = await fetch(`http://localhost:${PORT}/manifest.json`);
  expect(res.status).toBe(200);
  expect(res.headers.get("access-control-allow-origin")).toBe("*");

  const manifest = await res.json();
  expect(manifest.id).toBe("community.eu-movies");
  expect(manifest.catalogs.length).toBe(4);
});

test("GET /catalog/movie/eu-popular-movies.json returns metas array", async () => {
  const res = await fetch(`http://localhost:${PORT}/catalog/movie/eu-popular-movies.json`);
  expect(res.status).toBe(200);

  const body = await res.json();
  expect(body).toHaveProperty("metas");
  expect(Array.isArray(body.metas)).toBe(true);
});

test("GET /catalog/movie/unknown.json returns empty metas", async () => {
  const res = await fetch(`http://localhost:${PORT}/catalog/movie/unknown.json`);
  expect(res.status).toBe(200);

  const body = await res.json();
  expect(body.metas).toEqual([]);
});

test("GET /meta/movie/tmdb:123.json returns meta object", async () => {
  const res = await fetch(`http://localhost:${PORT}/meta/movie/tmdb:123.json`);
  expect(res.status).toBe(200);

  const body = await res.json();
  expect(body).toHaveProperty("meta");
});

test("CORS headers are set on all responses", async () => {
  const res = await fetch(`http://localhost:${PORT}/manifest.json`);
  expect(res.headers.get("access-control-allow-origin")).toBe("*");
  expect(res.headers.get("access-control-allow-headers")).toBe("*");
});
```

**Step 2: Run test to verify it fails**

Run: `bun test index.test.ts`
Expected: FAIL (server not implemented)

**Step 3: Write the implementation**

```typescript
// index.ts
import { manifest } from "./lib/manifest";
import { TMDBClient } from "./lib/tmdb";
import { getCatalog, movieToMetaPreview, seriesToMetaPreview } from "./lib/catalog";
import { movieToMeta, seriesToMeta } from "./lib/meta";

const TMDB_API_KEY = process.env.TMDB_API_KEY;
if (!TMDB_API_KEY) {
  console.error("TMDB_API_KEY environment variable is required");
  process.exit(1);
}

const tmdb = new TMDBClient(TMDB_API_KEY);

function corsHeaders(): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*",
  };
}

function jsonResponse(data: unknown): Response {
  return new Response(JSON.stringify(data), {
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders(),
    },
  });
}

async function handleCatalog(type: string, id: string, skip: number): Promise<Response> {
  const catalogConfig = getCatalog(id);
  if (!catalogConfig || catalogConfig.type !== type) {
    return jsonResponse({ metas: [] });
  }

  const page = Math.floor(skip / 20) + 1;
  const today = new Date().toISOString().slice(0, 10);

  try {
    if (catalogConfig.type === "movie") {
      const response = await tmdb.discoverMovies({
        sortBy: catalogConfig.sortBy,
        page,
        releaseDateLte: catalogConfig.isNew ? today : undefined,
      });
      const metas = response.results.map(movieToMetaPreview);
      return jsonResponse({ metas });
    } else {
      const response = await tmdb.discoverSeries({
        sortBy: catalogConfig.sortBy,
        page,
        releaseDateLte: catalogConfig.isNew ? today : undefined,
      });
      const metas = response.results.map(seriesToMetaPreview);
      return jsonResponse({ metas });
    }
  } catch (error) {
    console.error("Catalog error:", error);
    return jsonResponse({ metas: [] });
  }
}

async function handleMeta(type: string, id: string): Promise<Response> {
  const tmdbId = parseInt(id.replace("tmdb:", ""), 10);
  if (isNaN(tmdbId)) {
    return jsonResponse({ meta: null });
  }

  try {
    if (type === "movie") {
      const movie = await tmdb.getMovie(tmdbId);
      return jsonResponse({ meta: movieToMeta(movie) });
    } else if (type === "series") {
      const series = await tmdb.getSeries(tmdbId);
      return jsonResponse({ meta: seriesToMeta(series) });
    }
    return jsonResponse({ meta: null });
  } catch (error) {
    console.error("Meta error:", error);
    return jsonResponse({ meta: null });
  }
}

export const server = Bun.serve({
  port: process.env.PORT || 3000,
  fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;

    // Handle CORS preflight
    if (req.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders() });
    }

    // Manifest
    if (path === "/manifest.json") {
      return jsonResponse(manifest);
    }

    // Catalog: /catalog/{type}/{id}.json
    const catalogMatch = path.match(/^\/catalog\/(\w+)\/([^/]+)\.json$/);
    if (catalogMatch) {
      const [, type, id] = catalogMatch;
      const skip = parseInt(url.searchParams.get("skip") || "0", 10);
      return handleCatalog(type, id, skip);
    }

    // Meta: /meta/{type}/{id}.json
    const metaMatch = path.match(/^\/meta\/(\w+)\/([^/]+)\.json$/);
    if (metaMatch) {
      const [, type, id] = metaMatch;
      return handleMeta(type, id);
    }

    // 404
    return new Response("Not Found", { status: 404, headers: corsHeaders() });
  },
});

console.log(`EU Movies addon running at http://localhost:${server.port}`);
console.log(`Add to Stremio: http://localhost:${server.port}/manifest.json`);
```

**Step 4: Run test to verify it passes**

Run: `bun test index.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add index.ts index.test.ts
git commit -m "feat: add HTTP server with all endpoints"
```

---

### Task 8: Environment Setup

**Files:**
- Create: `.env.example`

**Step 1: Create example env file**

```bash
# .env.example
TMDB_API_KEY=your_tmdb_api_key_here
PORT=3000
```

**Step 2: Verify .gitignore excludes .env**

Check that `.gitignore` contains `.env` (should already be there from bun init).

**Step 3: Commit**

```bash
git add .env.example
git commit -m "docs: add environment example file"
```

---

### Task 9: Final Integration Test

**Step 1: Create a .env file with real TMDB key**

```bash
cp .env.example .env
# Edit .env and add your real TMDB_API_KEY
```

**Step 2: Run all tests**

Run: `bun test`
Expected: All tests pass

**Step 3: Manual smoke test**

Run: `bun run index.ts`

Test in browser or curl:
- `curl http://localhost:3000/manifest.json`
- `curl http://localhost:3000/catalog/movie/eu-popular-movies.json`
- `curl http://localhost:3000/meta/movie/tmdb:299536.json`

**Step 4: Final commit**

```bash
git add -A
git commit -m "feat: complete EU Movies Stremio addon"
```

---

## Summary

9 tasks total:
1. TypeScript types
2. European countries configuration
3. Addon manifest
4. TMDB API client
5. Catalog handler
6. Meta handler
7. HTTP server
8. Environment setup
9. Final integration test

After completion, the addon will be ready to deploy to any Bun-compatible hosting platform.
