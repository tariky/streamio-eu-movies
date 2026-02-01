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
