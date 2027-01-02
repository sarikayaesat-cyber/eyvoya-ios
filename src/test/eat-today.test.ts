import { describe, expect, it } from "vitest";
import { eatSpeech, eatToday, recommend, scoreRestaurant } from "@/lib/eat-today";
import type { RestaurantWithStats } from "@/lib/restaurants";

const NOW = Date.parse("2026-12-01T00:00:00Z");
const daysAgo = (d: number) => new Date(NOW - d * 864e5).toISOString();
function place(name: string, ratings: number[], opts: { days?: number; lat?: number; lng?: number; cuisine?: string; city?: string } = {}): RestaurantWithStats {
  const reviews = ratings.map((rating, i) => ({ id: `${name}-${i}`, rating, body: "ok", author_name: "A", created_at: daysAgo(opts.days ?? 400) }));
  return {
    id: name, name, cuisine: opts.cuisine ?? "Cafe", city: opts.city ?? "Perth", address: `1 Test St, ${opts.city ?? "Perth"} WA`, description: "", food_categories: "", drinks: "", desserts: "",
    latitude: opts.lat ?? null, longitude: opts.lng ?? null, reviews, reviewCount: reviews.length,
    avgRating: reviews.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null,
  } as unknown as RestaurantWithStats;
}
const NONE = { country: "AU", city: "", suburb: "" };
const PERTH = { lat: -31.95, lng: 115.86 };

describe("What Can I Eat Today ranking", () => {
  it("ranks many good reviews above a single perfect one", () => {
    const many = place("Many", [5, 4, 5, 4, 5, 4, 5, 4]);
    const one = place("One", [5]);
    expect(recommend([one, many], null, false, NOW).map((p) => p.r.name)).toEqual(["Many", "One"]);
  });
  it("prefers recent reviews when ratings are equal", () => {
    expect(scoreRestaurant(place("New", [4, 4], { days: 5 }), null, NOW)).toBeGreaterThan(scoreRestaurant(place("Old", [4, 4], { days: 400 }), null, NOW));
  });
  it("puts places without reviews last and gives them no rating", () => {
    const picks = recommend([place("Empty", []), place("Rated", [3])], null, false, NOW);
    expect(picks.map((p) => p.r.name)).toEqual(["Rated", "Empty"]);
  });
  it("with GPS and no area, keeps only places within 30 km", () => {
    const near = place("Near", [4], { lat: -31.96, lng: 115.87 });
    const far = place("Far", [5, 5, 5], { lat: -33.87, lng: 151.2, city: "Sydney" });
    const a = eatToday("", [near, far], NONE, PERTH, "en", NOW);
    expect(a.picks.map((p) => p.r.name)).toEqual(["Near"]);
    expect(a.picks[0]!.km).toBeLessThan(3);
  });
  it("asks for a location only when no food was named; a named food is searched straight away", () => {
    const rows = [place("P", [5], { cuisine: "Pizza" })];
    const blank = eatToday("", rows, NONE, null, "en", NOW);
    expect(blank.needsLocation).toBe(true);
    expect(blank.picks).toEqual([]);
    const a = eatToday("pizza", rows, NONE, null, "en", NOW);
    expect(a.picks.map((p) => p.r.name)).toEqual(["P"]);
    expect(eatSpeech(a, "en")).toContain("Use My Location to hear how far");
  });
  it("matches the food asked for in the chosen area and never invents a match", () => {
    const rows = [place("Kebab House", [4], { cuisine: "Kebab" }), place("Bean", [5])];
    const area = { country: "AU", city: "Perth", suburb: "" };
    expect(eatToday("I feel like kebab today", rows, area, null, "en", NOW).picks.map((p) => p.r.name)).toEqual(["Kebab House"]);
    const sushi = eatToday("sushi", rows, area, null, "en", NOW);
    expect(sushi.picks).toEqual([]);
    expect(eatSpeech(sushi, "en")).toContain("could not find any listed restaurant for sushi");
    expect(sushi.alternatives).toContain("kebab");
  });
});

describe("What Can I Eat Today food understanding", () => {
  const food = (name: string, cuisine: string, extra: Record<string, unknown> = {}) => ({ ...place(name, [], { cuisine }), ...extra }) as RestaurantWithStats;
  const rows = [
    food("Kebapçı İskender", "İskender kebap", { city: "Bursa", address: "Osmangazi, Bursa, Türkiye" }),
    food("Çiya Sofrası", "Türk mutfağı", { city: "İstanbul", address: "Kadıköy, İstanbul, Türkiye" }),
    food("Green Spoon", "Vegetarian", { description: "plant-based bowls" }),
    food("Little Basil", "Thai", { food_categories: "Curries, Noodles" }),
    food("Sakura Lane", "Japanese", { food_categories: "Sushi, Ramen" }),
    food("Olive & Stone", "Italian", { food_categories: "Pizza, Pasta" }),
    food("Harbour Lantern", "Seafood"),
    food("Oxford Grill", "Australian", { food_categories: "Burgers, Steaks" }),
  ];
  const names = (text: string, lang: "en" | "tr" = "en", area = NONE) => eatToday(text, rows, area, null, lang, NOW).picks.map((p) => p.r.name).sort();
  it("finds kebab and Turkish restaurants for 'I want kebab' without needing a location", () => {
    expect(names("I want kebab")).toEqual(["Kebapçı İskender", "Çiya Sofrası"]);
    expect(names("kebap istiyorum", "tr")).toEqual(["Kebapçı İskender", "Çiya Sofrası"]);
  });
  it("matches each food only to restaurants that offer it", () => {
    expect(names("vegetarian food")).toEqual(["Green Spoon"]);
    expect(names("Asian cuisine")).toEqual(["Little Basil", "Sakura Lane"]);
    expect(names("Japanese food")).toEqual(["Sakura Lane"]);
    expect(names("pizza")).toEqual(["Olive & Stone"]);
    expect(names("Italian food")).toEqual(["Olive & Stone"]);
    expect(names("seafood")).toEqual(["Harbour Lantern"]);
    expect(names("deniz ürünleri", "tr")).toEqual(["Harbour Lantern"]);
    expect(names("burgers")).toEqual(["Oxford Grill"]);
  });
  it("returns no unrelated restaurants and offers foods the list really has", () => {
    const a = eatToday("Indian food", rows, NONE, null, "en", NOW);
    expect(a.picks).toEqual([]);
    expect(a.alternatives.length).toBeGreaterThan(0);
    expect(a.alternatives).not.toContain("Indian food");
    expect(eatSpeech(a, "en")).toContain("You could try");
  });
  it("says so when the food is only listed in another area", () => {
    const a = eatToday("kebab", rows, { country: "AU", city: "Perth", suburb: "" }, null, "en", NOW);
    expect(a.elsewhere).toBe(true);
    expect(a.picks.map((p) => p.r.name).sort()).toEqual(["Kebapçı İskender", "Çiya Sofrası"]);
    expect(eatSpeech(a, "en")).toContain("could not find anything for kebab in Perth");
  });
  it("answers the follow-up 'show me the highest-rated kebab restaurant' with one real place", () => {
    const rated = [...rows, { ...place("Star Kebab", [5, 5], { cuisine: "Kebab" }) }];
    const a = eatToday("Show me the highest-rated kebab restaurant", rated, NONE, null, "en", NOW);
    expect(a.picks.map((p) => p.r.name)).toEqual(["Star Kebab"]);
    const follow = eatToday("show me the highest rated one", rated, NONE, null, "en", NOW, "I want kebab");
    expect(follow.picks.map((p) => p.r.name)).toEqual(["Star Kebab"]);
    expect(eatSpeech(eatToday("highest rated kebab restaurant", rows, NONE, null, "en", NOW), "en")).toContain("None of these has an approved review yet");
  });
});
