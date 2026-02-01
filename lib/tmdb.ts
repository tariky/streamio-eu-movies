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
