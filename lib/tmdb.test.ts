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
