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
