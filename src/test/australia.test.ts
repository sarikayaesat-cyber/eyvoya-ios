import { describe, expect, it } from "vitest";
import { applyFilter, parseAustralianQuery, stateOf } from "@/lib/australia";
import { withLocation } from "@/lib/submission";
import type { Restaurant } from "@/lib/restaurants";

const r = (name: string, cuisine: string, address: string, food = ""): Restaurant => ({
  id: name, name, cuisine, city: "", address, description: "", food_categories: food, drinks: "", desserts: "",
  latitude: null, longitude: null, price_level: 1, phone: "", hours: "", accessibility_notes: "", photo_path: null, created_at: "2026-01-01",
});
const rows = [
  r("Green Spoon Cafe", "Cafe", "5 Market Street, Fremantle"),
  r("Bondi Brew", "Cafe", "1 Beach Rd, Bondi NSW"),
  r("Roma", "Italian", "3 Lygon St, Carlton VIC", "Pizza"),
  r("Burger Barn", "Australian", "8 Queen St, Brisbane QLD", "Burgers"),
];
const names = (text: string) => applyFilter(rows, parseAustralianQuery(text)).map((x) => x.name);

describe("Australia-wide search", () => {
  it("shows cafes in Perth", () => expect(names("Show me cafes in Perth")).toEqual(["Green Spoon Cafe"]));
  it("finds restaurants in Sydney", () => expect(names("Find restaurants in Sydney")).toEqual(["Bondi Brew"]));
  it("finds Italian restaurants in Melbourne", () => expect(names("Find Italian restaurants in Melbourne")).toEqual(["Roma"]));
  it("finds fast food in Brisbane", () => expect(names("Show me fast food restaurants in Brisbane")).toEqual(["Burger Barn"]));
  it("all cafes near me is a nearby cafe search", () => {
    const f = parseAustralianQuery("Show me all cafes near me");
    expect(f.category).toBe("cafes");
    expect(f.wantsNearby).toBe(true);
  });
  it("infers the state from a suburb", () => expect(stateOf(rows[0]!)).toBe("WA"));
  it("adds city and state to a submitted address", () => {
    const s = withLocation({ name: "a", address: "2 King St", contact_email: "a@b.co", cuisine: "Cafe", food_categories: "x", drinks: "", desserts: "" }, "Hobart", "TAS");
    expect(s.address).toBe("2 King St, Hobart TAS");
  });
});

import { parseLocationCommand } from "@/lib/australia";
describe("voice location selection", () => {
  it("sets the city", () => expect(parseLocationCommand("Set my city to Sydney")).toEqual({ kind: "place", country: "AU", city: "Sydney", state: "NSW" }));
  it("sets a state", () => expect(parseLocationCommand("I'm in Queensland")).toEqual({ kind: "place", country: "AU", city: undefined, state: "QLD" }));
  it("accepts a bare city name", () => expect(parseLocationCommand("Hobart")).toEqual({ kind: "place", country: "AU", city: "Hobart", state: "TAS" }));
  it("uses GPS", () => expect(parseLocationCommand("Use my current location")).toEqual({ kind: "gps" }));
  it("clears to all of Australia", () => expect(parseLocationCommand("Show all of Australia")).toEqual({ kind: "all" }));
  it("leaves searches alone", () => expect(parseLocationCommand("Show me cafes in Perth")).toBeNull());
});
describe("country by voice", () => {
  for (const t of ["All Australia", "Australia", "Set country to Australia"])
    it(`"${t}" shows all of Australia`, () => expect(parseLocationCommand(t)).toEqual({ kind: "all" }));
  it("explains other countries are not covered", () => expect(parseLocationCommand("Set country to New Zealand")).toEqual({ kind: "otherCountry", country: "new zealand" }));
});

import { applyFilter as af } from "@/lib/australia";
describe("country, city and suburb", () => {
  const list = [
    r("Freo Fish", "Seafood", "1 Marine Tce, Fremantle WA"),
    r("Park Thai", "Thai", "9 Albany Hwy, Victoria Park WA"),
    r("Joondalup Grill", "Grill", "4 Lakeside Dr, Joondalup WA"),
    r("Bondi Brew", "Cafe", "1 Beach Rd, Bondi NSW"),
    r("Kadıköy Kebap", "Turkish", "Moda Cd 5, Kadıköy, İstanbul"),
  ];
  const f = (x: Partial<Parameters<typeof af>[1]>) => af(list, { category: "all", terms: [], wantsNearby: false, ...x }).map((y) => y.name);
  it("Perth suburb shows only that suburb", () => expect(f({ country: "AU", city: "Perth", suburb: "Fremantle" })).toEqual(["Freo Fish"]));
  it("Victoria Park stays in Perth, WA", () => expect(f({ country: "AU", state: "WA", city: "Perth", suburb: "Victoria Park" })).toEqual(["Park Thai"]));
  it("Perth city shows all Perth suburbs", () => expect(f({ country: "AU", city: "Perth" })).toEqual(["Freo Fish", "Park Thai", "Joondalup Grill"]));
  it("Australia excludes Turkey", () => expect(f({ country: "AU" })).not.toContain("Kadıköy Kebap"));
  it("Turkey shows Turkish restaurants", () => expect(f({ country: "TR", city: "İstanbul", suburb: "Kadıköy" })).toEqual(["Kadıköy Kebap"]));
  it("voice: set my suburb to Joondalup", () => expect(parseLocationCommand("Set my suburb to Joondalup")).toMatchObject({ country: "AU", city: "Perth", suburb: "Joondalup" }));
  it("voice: Turkey", () => expect(parseLocationCommand("Set country to Turkey")).toEqual({ kind: "place", country: "TR" }));
  it("submission adds suburb and country", () => {
    const s = withLocation({ name: "a", address: "Moda Cd 5", contact_email: "a@b.co", cuisine: "x", food_categories: "x", drinks: "", desserts: "" }, "İstanbul", "", "Kadıköy", "Turkey");
    expect(s.address).toBe("Moda Cd 5, Kadıköy, İstanbul, Turkey");
  });
});
