/**
 * Country → city → suburb data. Add a country, city or suburb here and the home menus,
 * voice commands, filtering and the Add Your Restaurant form pick it up automatically.
 */
export type LocCity = { name: string; region?: string; suburbs: string[] };
export type LocCountry = { code: string; name: string; regionLabel?: string; cities: LocCity[]; available: boolean };

export const COUNTRIES: LocCountry[] = [
  { code: "AU", name: "Australia", regionLabel: "State or territory", available: true, cities: [
    { name: "Perth", region: "WA", suburbs: ["Joondalup", "Midland", "Fremantle", "Victoria Park", "Leederville", "Morley", "Ellenbrook", "Northbridge", "Subiaco", "South Perth", "Scarborough", "Mount Lawley", "Cottesloe", "Cannington", "Rockingham", "Armadale"] },
    { name: "Sydney", region: "NSW", suburbs: ["Bondi", "Parramatta", "Surry Hills", "Newtown", "Manly", "Chatswood", "Liverpool", "Blacktown", "Penrith", "Cronulla"] },
    { name: "Newcastle", region: "NSW", suburbs: ["Hamilton", "Merewether", "The Junction"] },
    { name: "Melbourne", region: "VIC", suburbs: ["Fitzroy", "St Kilda", "Carlton", "Richmond", "Brunswick", "Southbank", "Footscray", "Box Hill", "Dandenong", "Frankston"] },
    { name: "Geelong", region: "VIC", suburbs: ["Geelong West", "Belmont"] },
    { name: "Brisbane", region: "QLD", suburbs: ["Fortitude Valley", "South Brisbane", "West End", "New Farm", "Chermside", "Indooroopilly", "Sunnybank"] },
    { name: "Gold Coast", region: "QLD", suburbs: ["Surfers Paradise", "Broadbeach", "Southport", "Burleigh Heads"] },
    { name: "Cairns", region: "QLD", suburbs: ["Cairns City", "Edge Hill"] },
    { name: "Adelaide", region: "SA", suburbs: ["Glenelg", "Norwood", "North Adelaide", "Prospect", "Unley", "Port Adelaide"] },
    { name: "Canberra", region: "ACT", suburbs: ["Braddon", "Kingston", "Belconnen", "Manuka", "Woden"] },
    { name: "Darwin", region: "NT", suburbs: ["Parap", "Nightcliff", "Casuarina"] },
    { name: "Hobart", region: "TAS", suburbs: ["Sandy Bay", "Battery Point", "North Hobart"] },
    { name: "Launceston", region: "TAS", suburbs: ["Invermay", "Newstead"] },
  ] },
  { code: "TR", name: "Turkey", available: true, cities: [
    { name: "İstanbul", suburbs: ["Kadıköy", "Beşiktaş", "Şişli", "Üsküdar", "Fatih", "Beyoğlu", "Bakırköy", "Ataşehir"] },
    { name: "Ankara", suburbs: ["Çankaya", "Keçiören", "Yenimahalle", "Etimesgut", "Mamak"] },
    { name: "İzmir", suburbs: ["Konak", "Karşıyaka", "Bornova", "Buca", "Çeşme", "Alsancak"] },
    { name: "Antalya", suburbs: ["Muratpaşa", "Konyaaltı", "Kepez", "Alanya", "Kemer"] },
    { name: "Bursa", suburbs: ["Osmangazi", "Nilüfer", "Yıldırım", "Mudanya"] },
  ] },
  { code: "OTHER", name: "Other countries (coming soon)", available: false, cities: [] },
];

/** Lower-case, accent-free, space-padded text so "Kadikoy" and "Kadıköy" match. */
export const normLoc = (s: string) => ` ${s.replace(/ı/g, "i").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
const has = (hay: string, phrase: string) => hay.includes(normLoc(phrase));

export const countryByCode = (code: string) => COUNTRIES.find((c) => c.code === code);
export const findCity = (country: string, name: string) => countryByCode(country)?.cities.find((c) => c.name === name);

type Place = { city: string; address: string };
/** The country/city a restaurant belongs to, judged from its saved city and address. */
export function locate(r: Place): { country: string; city?: LocCity | undefined } {
  const hay = normLoc(`${r.city} ${r.address}`);
  for (const c of COUNTRIES) {
    const city = c.cities.find((x) => has(hay, x.name)) ?? c.cities.find((x) => x.suburbs.some((s) => has(hay, s)));
    if (city) return { country: c.code, city };
  }
  return { country: has(hay, "turkey") || has(hay, "turkiye") ? "TR" : "AU" };
}

export const inSuburb = (r: Place, suburb: string) => has(normLoc(`${r.city} ${r.address}`), suburb);

/** Finds a spoken suburb name, e.g. "Fremantle" → Perth, Australia. */
export function findSuburb(text: string): { country: string; city: LocCity; suburb: string } | undefined {
  const hay = normLoc(text);
  for (const c of COUNTRIES) for (const city of c.cities) for (const s of city.suburbs) if (has(hay, s)) return { country: c.code, city, suburb: s };
  return undefined;
}
export function findCountryCity(text: string): { country: string; city: LocCity } | undefined {
  const hay = normLoc(text);
  for (const c of COUNTRIES) if (c.code !== "AU") for (const city of c.cities) if (has(hay, city.name)) return { country: c.code, city };
  return undefined;
}
