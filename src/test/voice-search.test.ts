import { describe, expect, it } from "vitest";
import { matchesTerms, parseVoiceQuery, distanceKm, type Restaurant } from "@/lib/restaurants";
import { mapsUrl } from "@/lib/navigation";

const restaurant = (name: string, cuisine: string, city: string, food: string, latitude = -31.98): Restaurant => ({
  id: name, name, cuisine, city, address: `10 Main Street, ${city}`, description: "", food_categories: food,
  drinks: "", desserts: "", latitude, longitude: 115.89, price_level: 1, phone: "", hours: "", accessibility_notes: "", photo_path: null, created_at: "2026-01-01",
});
const rows = [restaurant("Kebab House", "Turkish", "Perth", "Kebabs"), restaurant("Green Kitchen", "Vegetarian", "Perth", "Vegetarian meals"), restaurant("Thai Park", "Thai", "Victoria Park", "Curry"), restaurant("Thai North", "Thai", "Northbridge", "Curry", -31.95)];
const search = (text: string) => rows.filter((r) => matchesTerms(r, parseVoiceQuery(text).terms)).map((r) => r.name);
describe("free natural restaurant search", () => {
  it("understands the launch film's exact nearby request", () => {
    expect(parseVoiceQuery("EYVOYA, can you find a nice restaurant near me?")).toEqual({ terms: [], wantsNearby: true });
    expect(search("EYVOYA, can you find a nice restaurant near me?")).toHaveLength(rows.length);
  });
  it("keeps food, suburb and restaurant-name words meaningful", () => {
    expect(parseVoiceQuery("EYVOYA, can you find a nice restaurant in Victoria Park?").terms).toEqual(["victoria", "park"]);
    expect(search("EYVOYA, find Thai restaurants in Victoria Park")).toEqual(["Thai Park"]);
    expect(parseVoiceQuery("Nice Noodle").terms).toEqual(["nice", "noodle"]);
  });
  it("finds kebab restaurants", () => { expect(search("find a kebab restaurant")).toEqual(["Kebab House"]); });
  it("finds vegetarian restaurants", () => { expect(search("find vegetarian restaurants")).toEqual(["Green Kitchen"]); });
  it("requires both Thai cuisine and Victoria Park", () => { expect(search("find Thai restaurants in Victoria Park")).toEqual(["Thai Park"]); });
  it("recognises nearest without requiring a searchable word", () => { expect(parseVoiceQuery("find the nearest restaurant")).toEqual({ terms: [], wantsNearby: true }); });
  it("sorts nearby restaurants using GPS coordinates", () => {
    const loc = { lat: -31.98, lng: 115.89 };
    const sorted = [rows[3], rows[2]].filter((r): r is Restaurant => !!r).sort((a, b) => (distanceKm(loc, a) ?? Infinity) - (distanceKm(loc, b) ?? Infinity));
    expect(sorted.map((r) => r.name)).toEqual(["Thai Park", "Thai North"]);
  });
  it("extracts the restaurant from take me to Saigon Restaurant", () => { expect(parseVoiceQuery("take me to Saigon Restaurant").terms).toEqual(["saigon"]); });
  it("passes the GPS origin into walking and driving links", () => {
    for (const mode of ["walking", "driving"] as const) {
      const url = new URL(mapsUrl("Saigon Restaurant", mode, "en", { lat: -31.98, lng: 115.89 }));
      expect(url.searchParams.get("origin")).toBe("-31.98,115.89");
      expect(url.searchParams.get("travelmode")).toBe(mode);
    }
  });
});