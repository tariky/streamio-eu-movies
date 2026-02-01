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
