import { describe, expect, it } from "vitest";
import { resolveRestaurantVoiceCommand } from "@/lib/restaurant-voice-command";
import { matchesTerms, parseVoiceQuery, type RestaurantWithStats } from "@/lib/restaurants";

const row = (name: string, cuisine: string, drinks = ""): RestaurantWithStats => ({
  id: name, name, cuisine, drinks, city: "Perth", address: "10 Main Street", description: "", food_categories: "", desserts: "", hours: "", phone: "", latitude: null, longitude: null, price_level: 1, accessibility_notes: "", photo_path: null, created_at: "2026-01-01", reviews: [], avgRating: null, reviewCount: 0,
});
const rows = [row("Esat Cafe", "Cafe", "Coffee"), row("Italian Table", "Italian"), row("Thai House", "Thai")];
describe("shared existing Press restaurant commands", () => {
  it("opens the saved Esat Cafe directly", () => {
    const result = resolveRestaurantVoiceCommand("I want to go to Esat Cafe", rows);
    expect(result?.kind).toBe("detail");
    if (result?.kind === "detail") expect(result.restaurant.id).toBe("Esat Cafe");
  });
  it("shows every saved restaurant for all restaurants", () => {
    const result = resolveRestaurantVoiceCommand("Show me all restaurants", rows);
    expect(result).toEqual({ kind: "search", query: "" });
    if (result?.kind === "search") expect(rows.filter((r) => matchesTerms(r, parseVoiceQuery(result.query).terms))).toHaveLength(3);
  });
  it("finds Italian without automatically opening a category match", () => {
    const result = resolveRestaurantVoiceCommand("Find Italian restaurants", rows);
    expect(result?.kind).toBe("search");
    if (result?.kind === "search") expect(rows.filter((r) => matchesTerms(r, parseVoiceQuery(result.query).terms)).map((r) => r.name)).toEqual(["Italian Table"]);
  });
  it("finds a coffee shop without requiring shop in its saved description", () => {
    const result = resolveRestaurantVoiceCommand("I want to find a coffee shop", rows);
    expect(result?.kind).toBe("search");
    if (result?.kind === "search") expect(rows.filter((r) => matchesTerms(r, parseVoiceQuery(result.query).terms)).map((r) => r.name)).toEqual(["Esat Cafe"]);
  });
  it("does not invent or open an unknown restaurant", () => expect(resolveRestaurantVoiceCommand("I want to go to Missing Cafe", rows)?.kind).toBe("search"));
  it("does not choose between duplicate names", () => expect(resolveRestaurantVoiceCommand("Open Esat Cafe", [...rows, row("Esat Cafe", "Cafe")])?.kind).toBe("search"));
  it("preserves walk mode for named destinations", () => {
    const result = resolveRestaurantVoiceCommand("Walk to Esat Cafe", rows);
    expect(result?.kind).toBe("detail");
    if (result?.kind === "detail") expect(result.nav).toBe("walking");
  });
  it("leaves walk and drive commands for existing direction controls", () => {
    expect(resolveRestaurantVoiceCommand("walk", rows)).toBeNull();
    expect(resolveRestaurantVoiceCommand("drive", rows)).toBeNull();
  });
  it("keeps restaurant names in review dictation as review text", () => expect(resolveRestaurantVoiceCommand("Esat Cafe has lovely coffee", rows, true)).toBeNull());
  it("allows explicit restaurant searches from the review microphone", () => expect(resolveRestaurantVoiceCommand("Find Italian restaurants", rows, true)?.kind).toBe("search"));
});