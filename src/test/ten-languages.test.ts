import { describe, expect, it } from "vitest";
import { LANGS, localizeSearch, type Lang } from "@/lib/i18n";
import { parseAustralianQuery } from "@/lib/australia";
import { eatSpeech, eatToday, findRestaurants, nearbyRestaurants } from "@/lib/eat-today";
import { extras, favAction, isNo, isYes } from "@/lib/voice-extras";
import { placesAction } from "@/lib/my-places";
import { homeCopy } from "@/lib/home-copy";
import type { RestaurantWithStats } from "@/lib/restaurants";

const place = (name: string, cuisine: string, o: Partial<RestaurantWithStats> = {}) => ({
  id: name, name, cuisine, city: "Perth", address: "1 Test St, Perth WA", description: "", food_categories: "", drinks: "", desserts: "",
  latitude: null, longitude: null, reviews: [], reviewCount: 0, avgRating: null, ...o,
}) as unknown as RestaurantWithStats;
const rows = [
  place("Istanbul Grill", "Turkish", { food_categories: "Kebab, Doner" }),
  place("Olive", "Italian", { food_categories: "Pizza, Pasta" }),
  place("Green Spoon Cafe", "Vegetarian", { address: "5 Market Street, Fremantle", city: "Fremantle", latitude: -32.055, longitude: 115.747 }),
  place("Harbour", "Seafood", { latitude: -31.974, longitude: 115.851 }),
  place("Sydney Bites", "Burgers", { city: "Sydney", address: "1 George St, Sydney NSW", latitude: -33.87, longitude: 151.2 }),
];
const NONE = { country: "AU", city: "", suburb: "" };
const names = (text: string, lang: Lang) => eatToday(text, rows, NONE, null, lang).picks.map((p) => p.r.name);

const KEBAB: Record<Lang, string> = {
  en: "I want kebab", tr: "Kebap istiyorum", ar: "أريد كباب", fr: "Je veux un kebab", de: "Ich möchte Kebab", es: "Quiero kebab", it: "Voglio un kebab", zh: "我想吃烤肉", hi: "मुझे कबाब चाहिए", el: "Θέλω κεμπάπ",
};
const VEG: Record<Lang, string> = {
  en: "vegetarian food", tr: "vejetaryen yemek", ar: "طعام نباتي", fr: "cuisine végétarienne", de: "vegetarisches Essen", es: "comida vegetariana", it: "cibo vegetariano", zh: "素食", hi: "शाकाहारी खाना", el: "χορτοφαγικό φαγητό",
};
const SEAFOOD: Record<Lang, string> = {
  en: "seafood", tr: "deniz ürünleri", ar: "مأكولات بحرية", fr: "fruits de mer", de: "Meeresfrüchte", es: "mariscos", it: "frutti di mare", zh: "海鲜", hi: "समुद्री भोजन", el: "θαλασσινά",
};
const PIZZA: Record<Lang, string> = {
  en: "pizza please", tr: "pizza lütfen", ar: "بيتزا من فضلك", fr: "une pizza s'il vous plaît", de: "Pizza bitte", es: "pizza por favor", it: "una pizza per favore", zh: "披萨", hi: "पिज़्ज़ा चाहिए", el: "πίτσα παρακαλώ",
};
const YES: Record<Lang, string> = { en: "yes", tr: "evet", ar: "نعم", fr: "oui", de: "ja", es: "sí", it: "sì", zh: "是的", hi: "हाँ", el: "ναι" };
const NO: Record<Lang, string> = { en: "no", tr: "hayır", ar: "لا", fr: "non", de: "nein", es: "no", it: "no", zh: "不是", hi: "नहीं", el: "όχι" };

describe.each(LANGS.map((l) => l.code))("voice in %s", (lang) => {
  it("finds the food asked for and nothing else", () => {
    expect(names(KEBAB[lang], lang)).toEqual(["Istanbul Grill"]);
    expect(names(VEG[lang], lang)).toEqual(["Green Spoon Cafe"]);
    expect(names(SEAFOOD[lang], lang)).toEqual(["Harbour"]);
    expect(names(PIZZA[lang], lang)).toEqual(["Olive"]);
  });
  it("answers in that language", () => {
    const speech = eatSpeech(eatToday(KEBAB[lang], rows, NONE, null, lang), lang);
    expect(speech).toContain("Istanbul Grill");
    if (lang !== "en") expect(speech).not.toContain("I found");
  });
  it("understands the example commands it suggests", () => {
    const [favs, nearVeg, inSuburb] = extras(lang).examples;
    expect(favAction(favs!) ?? favAction(localizeSearch(favs!, lang))).toBe("list");
    const near = parseAustralianQuery(localizeSearch(nearVeg!, lang));
    expect(near).toMatchObject({ category: "cafes", wantsNearby: true, terms: ["vegetarian"] });
    expect(parseAustralianQuery(localizeSearch(inSuburb!, lang))).toMatchObject({ category: "cafes", suburb: "Victoria Park", terms: [] });
  });
  it("understands yes and no", () => {
    expect(isYes(YES[lang])).toBe(true);
    expect(isNo(NO[lang])).toBe(true);
    expect(isYes(NO[lang])).toBe(false);
  });
  it("has its own wording for every spoken message", () => {
    if (lang === "en") return;
    const en = homeCopy("en");
    const mine = homeCopy(lang);
    for (const k of ["notCaught", "locFail", "nearFound", "findNone", "askAgain", "sttNoSpeech"] as const) expect(mine[k]).not.toBe(en[k]);
    expect(extras(lang).pressHint).not.toBe(extras("en").pressHint);
  });
});

describe("My Places commands in other languages", () => {
  it("reads lists and adds places", () => {
    expect(placesAction(localizeSearch("mes lieux", "fr"))).toEqual({ list: "all", action: "list" });
    expect(placesAction(localizeSearch("最近去过", "zh"))).toEqual({ list: "recent", action: "list" });
    expect(favAction(localizeSearch("Füge Olive zu meinen Favoriten hinzu", "de"))).toBe("add");
  });
});

describe("My Location", () => {
  const PERTH = { lat: -31.95, lng: 115.86 };
  it("lists only places within reach, closest first", () => {
    const { picks, near } = nearbyRestaurants(rows, PERTH);
    expect(near).toBe(true);
    expect(picks.map((p) => p.r.name)).toEqual(["Harbour", "Green Spoon Cafe"]);
  });
  it("says when nothing is near and offers the closest listed places", () => {
    const { picks, near } = nearbyRestaurants(rows, { lat: -42.88, lng: 147.33 });
    expect(near).toBe(false);
    expect(picks.length).toBe(3);
  });
  it("finds by city, suburb, name and cuisine", () => {
    const find = (text: string, area = NONE) => findRestaurants(text, rows, area, null, "en").map((p) => p.r.name);
    expect(find("", { country: "AU", city: "Sydney", suburb: "" })).toEqual(["Sydney Bites"]);
    expect(find("", { country: "AU", city: "Perth", suburb: "Fremantle" })).toEqual(["Green Spoon Cafe"]);
    expect(find("green spoon")).toEqual(["Green Spoon Cafe"]);
    expect(find("kebab")).toEqual(["Istanbul Grill"]);
    expect(find("sushi")).toEqual([]);
    expect(findRestaurants("fruits de mer", rows, NONE, null, "fr").map((p) => p.r.name)).toEqual(["Harbour"]);
  });
});
