import { describe, expect, it } from "vitest";
import { LANGS, type Lang } from "@/lib/i18n";
import { findBrand, tidySpeech } from "@/lib/hospitality";
import { nothingToSearch, pressSearch } from "@/lib/press-search";
import type { RestaurantWithStats } from "@/lib/restaurants";

const place = (name: string, cuisine: string, o: Partial<RestaurantWithStats> = {}) => ({
  id: name, name, cuisine, city: "Perth", address: "1 Test St, Perth WA", description: "", food_categories: "", drinks: "", desserts: "",
  latitude: null, longitude: null, reviews: [], reviewCount: 0, avgRating: null, ...o,
}) as unknown as RestaurantWithStats;
const rows = [
  place("Istanbul Grill", "Turkish", { food_categories: "Kebab, Doner" }),
  place("Olive & Stone", "Italian", { food_categories: "Pizza, Pasta" }),
  place("Green Spoon Cafe", "Vegetarian", { food_categories: "Vegetarian, Vegan", drinks: "Coffee" }),
  place("Little Basil", "Thai", { food_categories: "Curries, Noodles" }),
  place("Esat restorant", "Cafe", { food_categories: "Pizza", desserts: "Cakes" }),
  place("Çiya Sofrası", "Türk mutfağı", { city: "İstanbul", address: "Kadıköy, İstanbul, Türkiye" }),
];
const AU = { country: "AU" };
const find = (text: string, lang: Lang = "en") => pressSearch(text, rows, lang, AU, null);
const names = (text: string, lang: Lang = "en") => { const a = find(text, lang); return a.kind === "results" ? a.list.map((x) => x.r.name).sort() : a.kind; };

describe("Press to Speak understands one or two words", () => {
  it("answers the film's exact sentence with real nearby places in distance order", () => {
    const nearby = [
      place("Further", "Cafe", { latitude: -31.99, longitude: 115.89 }),
      place("Closer", "Thai", { latitude: -31.98, longitude: 115.89 }),
    ];
    const result = pressSearch("EYVOYA, can you find a nice restaurant near me?", nearby, "en", AU, { lat: -31.98, lng: 115.89 });
    expect(result.spoken.wantsNearby).toBe(true);
    expect(result.kind === "results" && result.list.map((x) => x.r.name)).toEqual(["Closer", "Further"]);
  });
  it.each([
    ["Kebab", ["Istanbul Grill"]],
    ["Kebab shop", ["Istanbul Grill"]],
    ["Vegetarian", ["Green Spoon Cafe"]],
    ["Vegan", ["Green Spoon Cafe"]],
    ["Asian", ["Little Basil"]],
    ["Turkish", ["Istanbul Grill"]],
    ["Cafe", ["Esat restorant", "Green Spoon Cafe"]],
    ["Coffee shop", ["Esat restorant", "Green Spoon Cafe"]],
    ["Esat", ["Esat restorant"]],
    ["pizza", ["Esat restorant", "Olive & Stone"]],
  ])("%s", (said, expected) => { expect(names(said)).toEqual(expected); });

  it("lists every restaurant in the area for just 'Restaurant'", () => {
    expect(names("Restaurant")).toHaveLength(5);
  });
  it("corrects imperfect pronunciation", () => {
    expect(tidySpeech("kabab")).toBe("kebab");
    expect(tidySpeech("vegeterian resturant")).toBe("vegetarian restaurant");
    expect(tidySpeech("all restaurants")).toBe("all restaurants");
    expect(names("kabab shop")).toEqual(["Istanbul Grill"]);
    expect(names("vegitarian")).toEqual(["Green Spoon Cafe"]);
  });
  it("asks before showing a name heard slightly wrong", () => {
    const a = find("Esad");
    expect(a.kind).toBe("confirm");
    if (a.kind === "confirm") expect(a.restaurant.name).toBe("Esat restorant");
  });
});

describe("places that are not in the list", () => {
  it("recognises brands however they are said, and never shows them as results", () => {
    expect(findBrand("Starbucks")?.name).toBe("Starbucks");
    expect(findBrand("find a star bucks near me")?.name).toBe("Starbucks");
    expect(findBrand("Domino's")?.name).toBe("Domino's");
    expect(findBrand("dominos pizza")?.name).toBe("Domino's");
    expect(findBrand("maccas")?.name).toBe("McDonald's");
    expect(findBrand("kebab")).toBeNull();
    const a = find("Starbucks");
    expect(a.kind).toBe("missing");
    if (a.kind !== "missing") return;
    expect(a.brand).toBe("Starbucks");
    expect(a.alike).toBe(true);
    expect(a.similar.map((x) => x.r.name).sort()).toEqual(["Esat restorant", "Green Spoon Cafe"]);
    expect(a.similar.every((x) => rows.includes(x.r))).toBe(true);
  });
  it("offers pizza places for Domino's", () => {
    const a = find("Domino's");
    expect(a.kind === "missing" && a.similar.map((x) => x.r.name).sort()).toEqual(["Esat restorant", "Olive & Stone"]);
  });
  it("offers the same family of food when a cuisine is not listed", () => {
    const a = find("Chinese");
    expect(a.kind === "missing" && a.alike && a.similar.map((x) => x.r.name)).toEqual(["Little Basil"]);
  });
  it("claims nothing is similar to halal food and only offers other listed places", () => {
    const a = find("Halal");
    expect(a.kind === "missing" && a.alike).toBe(false);
  });
  it("says so when the only matches are in another area", () => {
    const tr = pressSearch("kebab", rows.filter((r) => r.name !== "Istanbul Grill"), "en", AU, null);
    expect(tr.kind === "elsewhere" && tr.list.map((x) => x.r.name)).toEqual(["Çiya Sofrası"]);
  });
  it("tells unclear speech from a search", () => {
    expect(nothingToSearch("um, hello please", "en")).toBe(true);
    expect(nothingToSearch("restaurant", "en")).toBe(false);
    expect(nothingToSearch("kebab", "en")).toBe(false);
    expect(nothingToSearch("near me", "en")).toBe(false);
  });
});

const WORDS: Record<string, Record<Exclude<Lang, "en">, string>> = {
  kebab: { tr: "kebap", ar: "كباب", fr: "kebab", de: "Kebab", es: "kebab", it: "kebab", zh: "烤肉", hi: "कबाब", el: "κεμπάπ" },
  vegetarian: { tr: "vejetaryen", ar: "نباتي", fr: "végétarien", de: "vegetarisch", es: "vegetariano", it: "vegetariano", zh: "素食", hi: "शाकाहारी", el: "χορτοφαγικό" },
  vegan: { tr: "vegan", ar: "فيغن", fr: "végane", de: "vegan", es: "vegano", it: "vegano", zh: "纯素", hi: "वीगन", el: "βίγκαν" },
  asian: { tr: "Asya mutfağı", ar: "آسيوي", fr: "asiatique", de: "asiatisch", es: "asiático", it: "asiatico", zh: "亚洲菜", hi: "एशियाई", el: "ασιατικό" },
  turkish: { tr: "Türk mutfağı", ar: "تركي", fr: "turc", de: "türkisch", es: "turco", it: "turco", zh: "土耳其菜", hi: "तुर्की", el: "τουρκικό" },
  cafe: { tr: "kafe", ar: "مقهى", fr: "café", de: "Café", es: "cafetería", it: "caffetteria", zh: "咖啡馆", hi: "कैफ़े", el: "καφετέρια" },
  restaurant: { tr: "restoran", ar: "مطعم", fr: "restaurant", de: "Restaurant", es: "restaurante", it: "ristorante", zh: "餐厅", hi: "रेस्टोरेंट", el: "εστιατόριο" },
  pizza: { tr: "pizza", ar: "بيتزا", fr: "pizza", de: "Pizza", es: "pizza", it: "pizza", zh: "披萨", hi: "पिज़्ज़ा", el: "πίτσα" },
};
const missing: Record<string, Record<Exclude<Lang, "en">, string>> = {
  chinese: { tr: "Çin mutfağı", ar: "صيني", fr: "chinois", de: "chinesisch", es: "chino", it: "cinese", zh: "中餐", hi: "चीनी", el: "κινέζικο" },
  halal: { tr: "helal", ar: "حلال", fr: "halal", de: "halal", es: "halal", it: "halal", zh: "清真", hi: "हलाल", el: "χαλάλ" },
  "fine dining": { tr: "lüks restoran", ar: "مطعم فاخر", fr: "restaurant gastronomique", de: "gehobene Küche", es: "alta cocina", it: "alta cucina", zh: "高级餐厅", hi: "फाइन डाइनिंग", el: "γκουρμέ" },
  starbucks: { tr: "Starbucks", ar: "ستاربكس", fr: "Starbucks", de: "Starbucks", es: "Starbucks", it: "Starbucks", zh: "星巴克", hi: "स्टारबक्स", el: "Starbucks" },
};

describe.each(LANGS.map((l) => l.code).filter((c): c is Exclude<Lang, "en"> => c !== "en"))("one-word requests in %s", (lang) => {
  it("finds the same listed places as the English word", () => {
    for (const [en, said] of Object.entries(WORDS)) expect(names(said[lang], lang), `${en}: ${said[lang]}`).toEqual(names(en));
  });
  it("recognises food and brands that are not listed instead of inventing a match", () => {
    for (const [en, said] of Object.entries(missing)) {
      expect(find(said[lang], lang).kind, `${en}: ${said[lang]}`).toBe("missing");
      expect(nothingToSearch(said[lang], lang), `${en}: ${said[lang]}`).toBe(false);
    }
    expect(find(missing["starbucks"]![lang], lang)).toMatchObject({ brand: "Starbucks", alike: true });
  });
});
