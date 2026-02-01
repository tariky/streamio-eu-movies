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
