import type { StremioManifest } from "./types";

export const manifest: StremioManifest = {
  id: "community.eu-movies",
  version: "1.0.0",
  name: "EU Movies",
  description: "European cinema - popular and new releases from France, Germany, Italy, Spain, and UK",
  resources: ["catalog", "meta"],
  types: ["movie", "series"],
  catalogs: [
    {
      type: "movie",
      id: "eu-popular-movies",
      name: "Popular European Movies",
      extra: [{ name: "skip" }],
    },
    {
      type: "series",
      id: "eu-popular-series",
      name: "Popular European Series",
      extra: [{ name: "skip" }],
    },
    {
      type: "movie",
      id: "eu-new-movies",
      name: "New European Movies",
      extra: [{ name: "skip" }],
    },
    {
      type: "series",
      id: "eu-new-series",
      name: "New European Series",
      extra: [{ name: "skip" }],
    },
  ],
};
