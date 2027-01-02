import { describe, expect, it } from "vitest";
import listings from "../../docs/turkey-restaurants.json";
import { applyFilter } from "@/lib/australia";
import type { Restaurant } from "@/lib/restaurants";

const rows: Restaurant[] = listings.map((listing, index) => ({
  id: String(index), name: listing.name, city: listing.city, address: listing.address,
  cuisine: listing.cuisine, phone: listing.phone, description: "", price_level: 0,
  hours: "", accessibility_notes: "", latitude: null, longitude: null,
  food_categories: "", drinks: "", desserts: "", photo_path: null, created_at: "2026-11-16",
}));

describe("verified Turkish restaurant location filtering", () => {
  const cases = [
    ["İstanbul", "Kadıköy", "Çiya Sofrası"],
    ["Ankara", "Çankaya", "Trilye Restoran"],
    ["İzmir", "Alsancak", "Deniz Restaurant"],
    ["Antalya", "Muratpaşa", "7 Mehmet"],
    ["Bursa", "Osmangazi", "Kebapçı İskender — İskender Efendi Konağı"],
  ];
  for (const [city, suburb, name] of cases) {
    it(`shows ${name} only under its city and district`, () => {
      expect(applyFilter(rows, { country: "TR", city, suburb, category: "all", terms: [], wantsNearby: false }).map((row) => row.name)).toEqual([name]);
    });
  }
  it("does not include Turkish restaurants under Australia", () => {
    expect(applyFilter(rows, { country: "AU", category: "all", terms: [], wantsNearby: false })).toEqual([]);
  });
});