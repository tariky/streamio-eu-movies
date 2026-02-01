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
