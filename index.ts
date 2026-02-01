import { manifest } from "./lib/manifest";
import { TMDBClient } from "./lib/tmdb";
import { getCatalog, movieToMetaPreview, seriesToMetaPreview } from "./lib/catalog";
import { movieToMeta, seriesToMeta } from "./lib/meta";

const TMDB_API_KEY = process.env.TMDB_API_KEY;
if (!TMDB_API_KEY) {
  console.error("TMDB_API_KEY environment variable is required");
  process.exit(1);
}

const tmdb = new TMDBClient(TMDB_API_KEY);

function corsHeaders(): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*",
  };
}

function jsonResponse(data: unknown): Response {
  return new Response(JSON.stringify(data), {
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders(),
    },
  });
}

async function handleCatalog(type: string, id: string, skip: number): Promise<Response> {
  const catalogConfig = getCatalog(id);
  if (!catalogConfig || catalogConfig.type !== type) {
    return jsonResponse({ metas: [] });
  }

  const page = Math.floor(skip / 20) + 1;
  const today = new Date().toISOString().slice(0, 10);

  try {
    if (catalogConfig.type === "movie") {
      const response = await tmdb.discoverMovies({
        sortBy: catalogConfig.sortBy,
        page,
        releaseDateLte: catalogConfig.isNew ? today : undefined,
      });
      const metas = response.results.map(movieToMetaPreview);
      return jsonResponse({ metas });
    } else {
      const response = await tmdb.discoverSeries({
        sortBy: catalogConfig.sortBy,
        page,
        releaseDateLte: catalogConfig.isNew ? today : undefined,
      });
      const metas = response.results.map(seriesToMetaPreview);
      return jsonResponse({ metas });
    }
  } catch (error) {
    console.error("Catalog error:", error);
    return jsonResponse({ metas: [] });
  }
}

async function handleMeta(type: string, id: string): Promise<Response> {
  const tmdbId = parseInt(id.replace("tmdb:", ""), 10);
  if (isNaN(tmdbId)) {
    return jsonResponse({ meta: null });
  }

  try {
    if (type === "movie") {
      const movie = await tmdb.getMovie(tmdbId);
      return jsonResponse({ meta: movieToMeta(movie) });
    } else if (type === "series") {
      const series = await tmdb.getSeries(tmdbId);
      return jsonResponse({ meta: seriesToMeta(series) });
    }
    return jsonResponse({ meta: null });
  } catch (error) {
    console.error("Meta error:", error);
    return jsonResponse({ meta: null });
  }
}

export const server = Bun.serve({
  port: process.env.PORT || 3000,
  fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;

    // Handle CORS preflight
    if (req.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders() });
    }

    // Manifest
    if (path === "/manifest.json") {
      return jsonResponse(manifest);
    }

    // Catalog: /catalog/{type}/{id}.json
    const catalogMatch = path.match(/^\/catalog\/(\w+)\/([^/]+)\.json$/);
    if (catalogMatch) {
      const [, type, id] = catalogMatch;
      const skip = parseInt(url.searchParams.get("skip") || "0", 10);
      return handleCatalog(type, id, skip);
    }

    // Meta: /meta/{type}/{id}.json
    const metaMatch = path.match(/^\/meta\/(\w+)\/([^/]+)\.json$/);
    if (metaMatch) {
      const [, type, id] = metaMatch;
      return handleMeta(type, id);
    }

    // 404
    return new Response("Not Found", { status: 404, headers: corsHeaders() });
  },
});

console.log(`EU Movies addon running at http://localhost:${server.port}`);
console.log(`Add to Stremio: http://localhost:${server.port}/manifest.json`);
