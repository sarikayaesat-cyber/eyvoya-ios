import { describe, expect, it, vi } from "vitest";
import type { AnyRoute } from "@tanstack/react-router";
import { isSitemapRouteIncluded, sitemapRestaurantIds, sitemapXML } from "./sitemap";

describe("EYVOYA sitemap", () => {
  it("uses the public domain and omits invented modification timestamps", () => {
    const xml = sitemapXML("https://eyvoya.com", [{ path: "/about" }, { path: "/about" }]);
    expect(xml.match(/<loc>/g)).toHaveLength(1);
    expect(xml).toContain("<loc>https://eyvoya.com/about</loc>");
    expect(xml).not.toContain("lastmod");
    expect(() => sitemapXML("https://eyvoya.com", [{ path: "//external.example" }])).toThrow();
  });
  it("excludes private subtrees even if a child opts in", () => {
    const parent = { options: { staticData: { sitemap: "exclude-subtree" } } } as unknown as AnyRoute;
    const child = { options: { staticData: { sitemap: true } }, parentRoute: parent } as unknown as AnyRoute;
    expect(isSitemapRouteIncluded(child)).toBe(false);
    expect(isSitemapRouteIncluded({ options: { staticData: { sitemap: true } } } as unknown as AnyRoute)).toBe(true);
  });
  it("includes restaurants from multiple batches", async () => {
    const read = vi.fn().mockResolvedValueOnce({ data: [{ id: "a" }, { id: "b" }], error: null })
      .mockResolvedValueOnce({ data: [{ id: "c" }], error: null }).mockResolvedValueOnce({ data: [], error: null });
    expect(await sitemapRestaurantIds(read, 2)).toEqual(["a", "b", "c"]);
    expect(read.mock.calls).toEqual([[0, 1], [2, 3], [3, 4]]);
  });
  it("rejects later-batch errors rather than returning partial results", async () => {
    const read = vi.fn().mockResolvedValueOnce({ data: [{ id: "a" }], error: null })
      .mockResolvedValueOnce({ data: null, error: new Error("unavailable") });
    await expect(sitemapRestaurantIds(read)).rejects.toThrow("unavailable");
  });
});