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
