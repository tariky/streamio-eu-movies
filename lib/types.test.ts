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
