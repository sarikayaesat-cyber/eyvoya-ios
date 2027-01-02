// What Press to Speak does with a plain search request: only real listed places, never an invented one.
import { applyFilter, parseAustralianQuery, type Filter, type StateCode } from "./australia";
import { foodMatches, similarPlaces } from "./eat-today";
import { findBrand } from "./hospitality";
import { localizeSearch, type Lang } from "./i18n";
import { distanceKm, type RestaurantWithStats } from "./restaurants";
import { closestName } from "./voice-extras";

export type PressArea = { country?: string | undefined; city?: string | undefined; suburb?: string | undefined; state?: StateCode | undefined };
export type Ranked<T> = { r: T; km: number | null };
type Loc = { lat: number; lng: number } | null;

/** Matching listed places, closest first when the location is known. "Kebab" also finds Turkish kitchens through each place's own food list. */
export function rankPlaces<T extends RestaurantWithStats>(rows: T[], f: Filter, loc: Loc): Ranked<T>[] {
  let list = applyFilter(rows, f);
  const food = !list.length && f.terms.length ? foodMatches(f.terms.join(" "), rows, "en") : null;
  if (food) list = applyFilter(food, { ...f, terms: [] });
  return list.map((r) => ({ r, km: loc ? distanceKm(loc, r) : null })).sort((a, b) => (loc ? (a.km ?? 1e9) - (b.km ?? 1e9) : 0));
}

/** Sounds and greetings that speech recognition writes down but that ask for nothing. */
const HESITATION = new Set("um umm uh uhh er erm hmm hm ah oh eh hello hi hey ok okay well so thanks thank eyvoya".split(" "));

/** The request in English command words; a brand said in another script is added by its usual name. */
function englishOf(text: string, lang: Lang) {
  const en = localizeSearch(text, lang);
  const brand = findBrand(text);
  return brand && !findBrand(en) ? `${en} ${brand.name}` : en;
}

/** True when the words carry nothing to search for: no food, name, kind of place, area or "near me". */
export function nothingToSearch(text: string, lang: Lang): boolean {
  const en = englishOf(text, lang);
  const p = parseAustralianQuery(en);
  if (p.category !== "all" || p.terms.some((w) => !HESITATION.has(w)) || p.city || p.state || p.suburb || p.wantsNearby) return false;
  return !/\b(restaurants?|places?|food|eat)\b/i.test(en);
}

export type PressResult<T> = { filter: Filter; spoken: Filter } & (
  | { kind: "results"; list: Ranked<T>[] }
  /** A name that is close to what was said but not exact: ask before showing it. */
  | { kind: "confirm"; restaurant: T }
  /** Nothing in the chosen area, but these listed places elsewhere match. */
  | { kind: "elsewhere"; list: Ranked<T>[] }
  /** Not in the list: `similar` is what can be offered instead; `alike` is false when it is only other listed places. */
  | { kind: "missing"; brand: string | null; similar: Ranked<T>[]; alike: boolean }
);

/** Turns a spoken or typed request into listed places, or into the honest follow-up question when there are none. */
export function pressSearch<T extends RestaurantWithStats>(text: string, rows: T[], lang: Lang, area: PressArea, loc: Loc): PressResult<T> {
  const spoken = parseAustralianQuery(englishOf(text, lang));
  const named = !!(spoken.city || spoken.state);
  const filter: Filter = {
    ...spoken,
    country: named ? "AU" : area.country,
    suburb: spoken.suburb ?? (named ? undefined : area.suburb),
    city: spoken.city ?? (spoken.state ? undefined : area.city),
    state: spoken.state ?? area.state,
  };
  const base = { filter, spoken };
  const list = rankPlaces(rows, filter, loc);
  if (list.length) return { ...base, kind: "results", list };
  const near = closestName(text, rows);
  if (near) return { ...base, kind: "confirm", restaurant: near };
  const open = { country: undefined, city: undefined, suburb: undefined, state: undefined };
  const anywhere = rankPlaces(rows, { ...filter, ...open }, loc);
  if (anywhere.length) return { ...base, kind: "elsewhere", list: anywhere };
  const brand = findBrand(text);
  const everything: Filter = { category: "all", terms: [], wantsNearby: false };
  const inArea = applyFilter(rows, { ...filter, category: "all", terms: [] });
  const pool = inArea.length ? inArea : rows;
  let alike = similarPlaces(text, pool, lang, brand?.food);
  if (!alike.length && spoken.category !== "all") alike = applyFilter(pool, { ...everything, category: spoken.category });
  if (!alike.length && pool !== rows) alike = similarPlaces(text, rows, lang, brand?.food);
  return { ...base, kind: "missing", brand: brand?.name ?? null, similar: rankPlaces(alike.length ? alike : pool, everything, loc).slice(0, 5), alike: alike.length > 0 };
}
