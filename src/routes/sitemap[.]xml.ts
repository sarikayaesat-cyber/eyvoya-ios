import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { isSitemapRouteIncluded, sitemapPathForLocation, sitemapRestaurantIds, sitemapStaticPaths, sitemapXML, type SitemapEntry } from "@/lib/sitemap";

const BASE_URL = "https://eyvoya.com";

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        try {
          const router = await getRouterInstance();
          const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));
          const routeId = "/restaurants/$id";
          if (isSitemapRouteIncluded(router.routesById[routeId])) {
            const { createClient } = await import("@supabase/supabase-js");
            // Same public configuration and SELECT visibility as restaurant browsing; no session or admin client.
            const key = import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
            const client = createClient(import.meta.env['VITE_SUPABASE_URL'], key, {
              auth: { persistSession: false, autoRefreshToken: false },
              global: { fetch: (input, init) => {
                const headers = new Headers(init?.headers);
                if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
                headers.set("apikey", key);
                return fetch(input, { ...init, headers });
              } },
            });
            const ids = await sitemapRestaurantIds(async (start, end) => await client.from("restaurants").select("id").order("id").range(start, end));
            for (const id of ids) {
              const location = router.buildLocation({ to: "/restaurants/$id", params: { id }, search: () => ({}), hash: "" });
              const path = sitemapPathForLocation(router, location, routeId);
              if (path) entries.push({ path });
            }
          }
          if (!entries.length) return new Response("No public sitemap pages", { status: 404 });
          return new Response(sitemapXML(BASE_URL, entries), {
            headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
          });
        } catch {
          return new Response("Sitemap temporarily unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
        }
      },
    },
  },
});