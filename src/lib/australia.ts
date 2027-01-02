import { matchesTerms, parseVoiceQuery, type Restaurant } from "./restaurants";
import { COUNTRIES, findCountryCity, findSuburb, inSuburb, locate } from "./locations";

export const STATES = [
  { code: "WA", name: "Western Australia" },
  { code: "NSW", name: "New South Wales" },
  { code: "VIC", name: "Victoria" },
  { code: "QLD", name: "Queensland" },
  { code: "SA", name: "South Australia" },
  { code: "ACT", name: "Australian Capital Territory" },
  { code: "NT", name: "Northern Territory" },
  { code: "TAS", name: "Tasmania" },
] as const;
export type StateCode = (typeof STATES)[number]["code"];

/** Australian cities come from the shared location list so suburb addresses still count for the city. */
export const CITIES: { name: string; state: StateCode; suburbs: string[] }[] = COUNTRIES.find((c) => c.code === "AU")!.cities
  .map((c) => ({ name: c.name, state: c.region as StateCode, suburbs: c.suburbs.map((x) => x.toLowerCase()) }));

export const CATEGORIES = [
  { id: "all", label: "All Restaurants", words: [] as string[], phrases: ["all restaurants"] },
  { id: "cafes", label: "Cafes", words: ["cafe", "coffee", "brunch", "breakfast"], phrases: ["cafes", "cafe", "coffee shops", "coffee"] },
  { id: "fast-food", label: "Fast Food", words: ["fast food", "burger", "fried chicken", "fish and chips", "takeaway", "kebab", "hot dog"], phrases: ["fast food", "takeaway", "burgers", "burger"] },
  { id: "bakeries", label: "Bakeries", words: ["bakery", "bread", "pastr", "pie", "croissant"], phrases: ["bakeries", "bakery"] },
  { id: "pubs-bars", label: "Pubs & Bars", words: ["pub", "bar", "beer", "wine", "cocktail", "brewery", "tavern"], phrases: ["pubs and bars", "pubs", "pub", "bars", "bar"] },
  { id: "desserts", label: "Desserts & Ice Cream", words: ["dessert", "ice cream", "gelato", "cake", "sweet"], phrases: ["desserts and ice cream", "ice cream", "desserts", "dessert", "gelato"] },
] as const;
export type CategoryId = (typeof CATEGORIES)[number]["id"];

const norm = (s: string) => ` ${s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
const has = (hay: string, phrase: string) => hay.includes(` ${phrase} `);

export function cityOf(r: Pick<Restaurant, "city" | "address">): (typeof CITIES)[number] | undefined {
  const hay = norm(`${r.city} ${r.address}`);
  return CITIES.find((c) => has(hay, c.name.toLowerCase()) || c.suburbs.some((s) => has(hay, s)));
}

export function stateOf(r: Pick<Restaurant, "city" | "address">): StateCode | undefined {
  const hay = norm(`${r.city} ${r.address}`);
  // City/suburb first so "Victoria Park" (Perth) is not mistaken for the state of Victoria.
  const city = cityOf(r)?.state;
  if (city) return city;
  return STATES.find((s) => has(hay, s.code.toLowerCase()) || has(hay, s.name.toLowerCase()))?.code;
}

export function matchesCategory(r: Restaurant, cat: CategoryId) {
  const c = CATEGORIES.find((x) => x.id === cat);
  if (!c || !c.words.length) return true;
  const hay = norm(`${r.name} ${r.cuisine} ${r.description} ${r.food_categories} ${r.drinks} ${r.desserts}`);
  return c.words.some((w) => hay.includes(` ${w}`));
}

export type Filter = { country?: string | undefined; suburb?: string | undefined; category: CategoryId; state?: StateCode | undefined; city?: string | undefined; terms: string[]; wantsNearby: boolean };

/** Pulls category, city and state out of a spoken or typed request; the remainder is free search terms. */
export function parseAustralianQuery(text: string): Filter {
  let hay = norm(text);
  let category: CategoryId = "all";
  outer: for (const c of CATEGORIES) {
    for (const p of c.phrases) if (has(hay, p)) { if (c.id !== "all") category = c.id; hay = hay.replace(` ${p} `, " "); break outer; }
  }
  let city: string | undefined;
  let state: StateCode | undefined;
  let suburb: string | undefined;
  // Spoken suburbs ("cafes in Fremantle") narrow to that suburb and its city.
  const sub = findSuburb(hay);
  if (sub && sub.country === "AU") {
    suburb = sub.suburb; city = sub.city.name; state = sub.city.region as StateCode;
    hay = hay.replace(` ${sub.suburb.toLowerCase()} `, " ");
  }
  if (!city) for (const c of CITIES) if (has(hay, c.name.toLowerCase())) { city = c.name; state = c.state; hay = hay.replace(` ${c.name.toLowerCase()} `, " "); break; }
  if (!city) for (const s of STATES) {
    if (has(hay, s.name.toLowerCase())) { state = s.code; hay = hay.replace(` ${s.name.toLowerCase()} `, " "); break; }
  }
  const { terms, wantsNearby } = parseVoiceQuery(hay);
  return { category, city, state, ...(suburb ? { suburb, country: "AU" } : {}), terms: terms.filter((t) => t !== "australia"), wantsNearby };
}

export function applyFilter<T extends Restaurant>(rows: T[], f: Filter): T[] {
  return rows.filter((r) =>
    matchesCategory(r, f.category) &&
    (!f.country || locate(r).country === f.country) &&
    (!f.city || (cityOf(r)?.name ?? locate(r).city?.name) === f.city) &&
    (!f.suburb || inSuburb(r, f.suburb)) &&
    (!f.state || stateOf(r) === f.state) &&
    matchesTerms(r, f.terms));
}

export function describeFilter(f: Filter) {
  const cat = CATEGORIES.find((c) => c.id === f.category)?.label ?? "All Restaurants";
  const place = f.suburb ? `${f.suburb}, ${f.city ?? ""}` : f.city ?? STATES.find((s) => s.code === f.state)?.name;
  return `${cat}${place ? ` in ${place}` : ""}`;
}

export type LocationCommand = { kind: "place"; country?: string | undefined; city?: string | undefined; state?: StateCode | undefined; suburb?: string | undefined } | { kind: "gps" } | { kind: "all" } | { kind: "otherCountry"; country: string };

const OTHER_COUNTRIES = ["new zealand", "united states", "america", "usa", "united kingdom", "england", "uk", "canada", "india", "china", "japan", "turkey", "turkiye", "greece", "italy", "france", "germany", "spain", "indonesia", "singapore", "malaysia", "thailand", "vietnam", "philippines", "ireland"];

/** Recognises spoken location choices such as "set my city to Sydney", "I'm in Queensland" or just "Hobart". */
export function parseLocationCommand(text: string): LocationCommand | null {
  const hay = norm(text);
  const intent = /\b(set|change|choose|select|switch|pick)\b.*\b(city|state|territory|location|area)\b|\b(i am|i m|im) in\b|\bmy (city|state|location|suburb|country) is\b|\b(tell me about|what about|what is in|whats in)\b/.test(hay);
  if (/\b(use|set|find)\b.*\b(my )?(current|gps) location\b|\bwhere i am\b/.test(hay)) return { kind: "gps" };
  if (/\b(all (of )?australia|whole (of )?australia|everywhere|any city|clear (the )?location)\b/.test(hay) || /^ (?:(?:set|change|choose|select|switch)\b.*\b)?(?:the )?(?:country (?:to |is )?)?australia $/.test(hay)) return { kind: "all" };
  if (/\b(turkey|turkiye)\b/.test(hay) && (intent || /\bcountry\b/.test(hay) || ["turkey", "turkiye"].includes(hay.trim()))) return { kind: "place", country: "TR" };
  const sub = findSuburb(text);
  if (sub && (intent || /\bsuburb\b/.test(hay) || hay.trim() === norm(sub.suburb).trim()))
    return { kind: "place", country: sub.country, city: sub.city.name, state: sub.city.region as StateCode | undefined, suburb: sub.suburb };
  const tc = findCountryCity(text);
  if (tc && (intent || hay.trim() === norm(tc.city.name).trim())) return { kind: "place", country: tc.country, city: tc.city.name };
  const country = OTHER_COUNTRIES.filter((c) => c !== "turkey" && c !== "turkiye").find((c) => has(hay, c));
  if (country && (intent || /\bcountry\b/.test(hay) || hay.trim() === country)) return { kind: "otherCountry", country };
  const f = parseAustralianQuery(text);
  if (!f.city && !f.state) return null;
  // A bare place name ("Melbourne") counts; anything with a category or other words is a search instead.
  const bare = f.category === "all" && f.terms.length === 0 && !/\b(restaurants?|cafes?|food|show|find)\b/.test(hay);
  return intent || bare ? { kind: "place", country: "AU", city: f.city, state: f.state } : null;
}
