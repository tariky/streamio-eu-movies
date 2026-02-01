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
