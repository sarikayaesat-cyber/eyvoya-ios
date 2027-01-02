// "What Can I Eat Today?": ranks the owner's listed restaurants from real approved reviews only.
import type { Lang } from "./i18n";
import { localizeSearch, t } from "./i18n";
import { applyFilter, describeFilter, matchesCategory, parseAustralianQuery, type Filter } from "./australia";
import { distanceKm, matchesTerms, type RestaurantWithStats } from "./restaurants";
import { EAT_L } from "./copy-langs";
import { describeFilterIn } from "./home-copy";
import { wordFor } from "./voice-lang";

/** With GPS and no chosen area, only places within this distance count as nearby. */
export const NEARBY_KM = 30;
export type Area = { country: string; city: string; suburb: string };
export type EatPick = { r: RestaurantWithStats; km: number | null; score: number };

/**
 * Rating quality tempered by how many reviews back it, plus small bonuses for
 * recent reviews and closeness. A place with no reviews gets no rating credit.
 */
export function scoreRestaurant(r: RestaurantWithStats, km: number | null, now = Date.now()) {
  const n = r.reviewCount;
  // Two neutral 3.5-star votes stop a single 5-star review outranking many good ones.
  const quality = n && r.avgRating != null ? (r.avgRating * n + 3.5 * 2) / (n + 2) : 0;
  const volume = (Math.min(n, 10) / 10) * 0.5;
  const newest = r.reviews.reduce((m, v) => Math.max(m, Date.parse(v.created_at) || 0), 0);
  const recency = newest ? 0.5 * Math.max(0, 1 - (now - newest) / 864e5 / 180) : 0;
  const near = km == null ? 0 : 0.5 * Math.max(0, 1 - km / NEARBY_KM);
  return quality + volume + recency + near;
}

export function recommend(rows: RestaurantWithStats[], loc: { lat: number; lng: number } | null, nearbyOnly: boolean, now = Date.now()): EatPick[] {
  return rows
    .map((r) => { const km = loc ? distanceKm(loc, r) : null; return { r, km, score: scoreRestaurant(r, km, now) }; })
    .filter((p) => !nearbyOnly || (p.km != null && p.km <= NEARBY_KM))
    .sort((a, b) => b.score - a.score || (a.km ?? 1e9) - (b.km ?? 1e9) || a.r.name.localeCompare(b.r.name));
}

const FILLER = new Set("something anything today tonight now feel feeling hungry im id ill lets let us have having craving crave fancy some really maybe just meal lunch dinner dont know surprise mood highest rated rating top reviewed one ones cuisine option options offering serving dish dishes type kind of bugun bu aksam yemek yemegi yemekleri mutfagi istiyorum canim cekiyor bir sey seyler ac acim ne yesem en iyi yuksek puanli restoran restorani lokanta goster bana".split(" "));

const fold = (s: string) => s.normalize("NFKD").replace(/\p{M}/gu, "").replace(/ı/g, "i").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
/** True when any phrase starts a word in the text, so "kebab" also covers "kebabs" and "kebabı". */
const starts = (hay: string, phrases: readonly string[]) => phrases.some((x) => ` ${hay}`.includes(` ${x}`));

/**
 * Foods people ask for: `key` is the English command word every language is turned into, `ask` is what they say, `match` is what
 * must appear in a restaurant's own cuisine, food list, description, drinks or desserts.
 */
const FOODS: { key: string; en: string; tr: string; ask: string[]; match: string[] }[] = [
  { key: "kebab", en: "kebab", tr: "kebap", ask: ["kebab", "kebap", "doner", "iskender", "shish", "sis kebap"], match: ["kebab", "kebap", "doner", "iskender", "turk"] },
  { key: "turkish", en: "Turkish food", tr: "Türk mutfağı", ask: ["turk"], match: ["turk", "kebab", "kebap", "doner", "iskender"] },
  { key: "vegetarian", en: "vegetarian food", tr: "vejetaryen", ask: ["vegetarian", "vejetaryen", "vejeteryan", "veggie", "meatless", "etsiz"], match: ["vegetarian", "vejetaryen", "vegan", "plant based"] },
  { key: "asian", en: "Asian food", tr: "Asya mutfağı", ask: ["asian", "asya"], match: ["asian", "asya", "thai", "japanese", "japon", "chinese", "cin mutfa", "sushi", "ramen", "noodle", "vietnam", "korea", "malaysia", "indonesia"] },
  { key: "chinese", en: "Chinese food", tr: "Çin mutfağı", ask: ["chinese", "cin yeme", "cin mutfa", "cin lokanta"], match: ["chinese", "cin mutfa", "dumpling", "dim sum"] },
  { key: "japanese", en: "Japanese food", tr: "Japon mutfağı", ask: ["japan", "japon"], match: ["japanese", "japon", "sushi", "ramen", "bento"] },
  { key: "sushi", en: "sushi", tr: "suşi", ask: ["sushi", "susi"], match: ["sushi", "susi"] },
  { key: "italian", en: "Italian food", tr: "İtalyan mutfağı", ask: ["ital"], match: ["ital", "pizza", "pasta"] },
  { key: "pizza", en: "pizza", tr: "pizza", ask: ["pizza"], match: ["pizza"] },
  { key: "seafood", en: "seafood", tr: "deniz ürünleri", ask: ["seafood", "sea food", "fish", "balik", "deniz urun"], match: ["seafood", "deniz urun", "fish", "balik", "oyster", "prawn", "barramundi"] },
  { key: "burger", en: "burgers", tr: "burger", ask: ["burger", "hamburger", "cheeseburger"], match: ["burger", "hamburger", "cheeseburger"] },
  { key: "indian", en: "Indian food", tr: "Hint mutfağı", ask: ["indian", "hint yeme", "hint mutfa"], match: ["indian", "hint mutfa", "tandoori", "biryani", "masala"] },
  { key: "thai", en: "Thai food", tr: "Tay mutfağı", ask: ["thai", "tay"], match: ["thai", "tayland"] },
  { key: "steak", en: "steak", tr: "biftek", ask: ["steak", "biftek"], match: ["steak", "biftek"] },
  { key: "chicken", en: "chicken", tr: "tavuk", ask: ["chicken", "tavuk"], match: ["chicken", "tavuk"] },
  { key: "salad", en: "salads", tr: "salata", ask: ["salad", "salata"], match: ["salad", "salata"] },
  { key: "breakfast", en: "breakfast", tr: "kahvaltı", ask: ["breakfast", "brunch", "kahvalti"], match: ["breakfast", "brunch", "kahvalti"] },
  { key: "mediterranean", en: "Mediterranean food", tr: "Akdeniz mutfağı", ask: ["mediterranean", "akdeniz"], match: ["mediterranean", "akdeniz"] },
  { key: "greek", en: "Greek food", tr: "Yunan mutfağı", ask: ["greek", "yunan"], match: ["greek", "yunan"] },
  { key: "mexican", en: "Mexican food", tr: "Meksika mutfağı", ask: ["mexican", "meksika"], match: ["mexican", "meksika", "taco", "burrito"] },
  { key: "vietnamese", en: "Vietnamese food", tr: "Vietnam mutfağı", ask: ["vietnam"], match: ["vietnam", "pho", "banh mi"] },
  { key: "korean", en: "Korean food", tr: "Kore mutfağı", ask: ["korea", "kore"], match: ["korea", "kore mutfa", "kimchi"] },
  { key: "cafes", en: "cafes", tr: "kafe", ask: ["cafe", "kafe", "coffee", "kahve"], match: ["cafe", "kafe", "coffee", "kahve"] },
  { key: "dessert", en: "desserts", tr: "tatlı", ask: ["dessert", "sweet", "tatli", "cake", "ice cream", "dondurma"], match: ["dessert", "tatli", "cake", "ice cream", "gelato", "dondurma"] },
  { key: "bakery", en: "bakeries", tr: "fırın", ask: ["bakery", "bakeries", "firin", "pastane"], match: ["bakery", "bread", "pastr", "croissant", "firin", "pastane"] },
  { key: "vegan", en: "vegan food", tr: "vegan", ask: ["vegan", "plant based"], match: ["vegan", "plant based"] },
  { key: "halal", en: "halal food", tr: "helal yemek", ask: ["halal", "helal"], match: ["halal", "helal"] },
  { key: "fine dining", en: "fine dining", tr: "şık restoran", ask: ["fine dining", "fine dine", "degustation", "gourmet", "upscale"], match: ["fine dining", "degustation", "tasting menu", "gourmet"] },
  { key: "family", en: "family restaurants", tr: "aile restoranı", ask: ["family"], match: ["family friendly", "family restaurant", "kids menu", "kid friendly", "child friendly", "aile restoran"] },
  { key: "noodles", en: "noodles", tr: "noodle", ask: ["noodle", "ramen"], match: ["noodle", "ramen", "udon"] },
  { key: "curry", en: "curry", tr: "köri", ask: ["curry", "curries", "kori"], match: ["curry", "curries"] },
  { key: "pasta", en: "pasta", tr: "makarna", ask: ["pasta", "makarna", "spaghetti"], match: ["pasta", "makarna", "spaghetti"] },
  { key: "sandwich", en: "sandwiches", tr: "sandviç", ask: ["sandwich", "sandvic", "toastie", "panini"], match: ["sandwich", "sandvic", "toastie", "panini", "wrap"] },
  { key: "lebanese", en: "Middle Eastern food", tr: "Orta Doğu mutfağı", ask: ["lebanese", "middle east", "falafel", "shawarma", "hummus", "arabic food"], match: ["lebanese", "middle east", "falafel", "shawarma", "hummus"] },
  { key: "bbq", en: "barbecue and grill", tr: "ızgara", ask: ["bbq", "barbecue", "barbeque", "grill", "izgara", "mangal"], match: ["bbq", "barbecue", "grill", "izgara", "mangal"] },
  { key: "pide", en: "pide", tr: "pide", ask: ["pide", "lahmacun", "gozleme"], match: ["pide", "lahmacun", "gozleme", "turk"] },
  { key: "french", en: "French food", tr: "Fransız mutfağı", ask: ["french", "fransiz"], match: ["french", "fransiz", "bistro"] },
  { key: "spanish", en: "Spanish food", tr: "İspanyol mutfağı", ask: ["spanish", "tapas", "ispanyol"], match: ["spanish", "tapas", "paella", "ispanyol"] },
  { key: "australian", en: "Australian food", tr: "Avustralya mutfağı", ask: ["australian food", "aussie food", "modern australian"], match: ["australian"] },
  { key: "gluten free", en: "gluten free food", tr: "glütensiz", ask: ["gluten", "glutensiz"], match: ["gluten free", "glutensiz"] },
];
/** Families of food, used only to offer similar listed places when the food asked for is not listed. Halal has none: nothing is "similar" to it. */
const GROUPS: Record<string, string> = Object.fromEntries(Object.entries({
  asian: "asian chinese japanese sushi thai vietnamese korean indian noodles curry",
  med: "kebab turkish greek mediterranean italian pizza pasta lebanese pide",
  grill: "burger steak chicken bbq sandwich australian",
  cafe: "cafes dessert bakery breakfast",
  veg: "vegetarian vegan salad",
  fancy: "fine dining,french,spanish",
}).flatMap(([g, keys]) => keys.split(keys.includes(",") ? "," : " ").map((k) => [k, g])));
/** The word for a food in the listener's language; the English word is used where it is the same. */
const foodLabel = (f: (typeof FOODS)[number], lang: Lang) =>
  lang === "tr" ? f.tr : lang === "en" ? f.en : wordFor(f.key, lang) ?? f.en;
const foodHay = (r: RestaurantWithStats) => fold(`${r.name} ${r.cuisine} ${r.food_categories} ${r.description} ${r.drinks} ${r.desserts}`);

export type EatMode = "best" | "nearest" | null;
export type EatAnswer = {
  picks: EatPick[];
  /** What the person asked for, e.g. "kebab"; empty when they had no preference. */
  food: string;
  where: string;
  /** True when nothing matched in the chosen or nearby area, so the matching places shown are further away. */
  elsewhere: boolean;
  /** Foods the list really has, offered when nothing matched the request. */
  alternatives: string[];
  mode: EatMode;
  /** True when no location is known, so no distances can be given. */
  noLocation: boolean;
  needsLocation: boolean;
  nearbyOnly: boolean;
  /** The words that named the food, kept so "show me the highest rated one" refers back to it. */
  carry: string;
};

function readFood(text: string, lang: Lang) {
  const local = localizeSearch(text, lang);
  const p = parseAustralianQuery(local);
  const q = fold(`${text} ${local}`);
  const foods = FOODS.filter((f) => starts(q, f.ask));
  const terms = foods.length || p.category !== "all" ? [] : p.terms.map(fold).filter((w) => w && !FILLER.has(w));
  const label = foods.length ? foods.map((f) => foodLabel(f, lang)).join(", ")
    : p.category !== "all" ? describeFilterIn({ category: p.category, terms: [], wantsNearby: false }, lang) : terms.join(" ");
  const test = (r: RestaurantWithStats) => {
    if (foods.length) { const hay = foodHay(r); return foods.some((f) => starts(hay, f.match)); }
    if (p.category !== "all") return matchesCategory(r, p.category);
    const hay = foodHay(r);
    return terms.every((w) => hay.includes(w) || (w.endsWith("s") && hay.includes(w.slice(0, -1))));
  };
  return { p, q, foods, label, test };
}

/** Turns a spoken or typed food wish plus a location into ranked, real restaurants. Never returns a place that does not match the food. */
export function eatToday(text: string, rows: RestaurantWithStats[], area: Area, loc: { lat: number; lng: number } | null, lang: Lang, now = Date.now(), prev = ""): EatAnswer {
  let wish = readFood(text, lang);
  const q = wish.q;
  const explicit = /(highest|top|best) (rated|rating|reviewed)|en yuksek puan|en iyi puan/.test(q);
  const mode: EatMode = /\b(closest|nearest)\b|en yakin/.test(q) ? "nearest" : explicit || /\bbest\b|\ben iyi\b/.test(q) ? "best" : null;
  const place = wish.p;
  let carry = wish.label ? text : "";
  // A follow-up such as "show me the highest rated one" keeps the food asked for before.
  if (!wish.label && mode && prev) { const before = readFood(prev, lang); if (before.label) { wish = before; carry = prev; } }
  const food = wish.label;
  const spokenPlace = !!(place.city || place.state || place.suburb);
  const hasPlace = spokenPlace || !!area.city || area.country === "TR";
  const anywhere: Filter = {
    category: "all", terms: [], wantsNearby: false,
    country: spokenPlace ? "AU" : area.city || area.country === "TR" ? area.country : undefined,
    city: spokenPlace ? place.city : area.city || undefined,
    suburb: spokenPlace ? place.suburb : area.suburb || undefined,
    state: place.state,
  };
  const where = describeFilter(anywhere).replace(/^All Restaurants( in )?/, "");
  const nearbyOnly = !hasPlace && !!loc;
  const base = { food, where, mode, noLocation: !loc, nearbyOnly, carry };
  if (!food && !hasPlace && !loc) return { ...base, picks: [], elsewhere: false, alternatives: [], needsLocation: true };
  const order = (list: EatPick[]) => mode === "best"
    ? [...list].sort((a, b) => (b.r.avgRating ?? -1) - (a.r.avgRating ?? -1) || b.r.reviewCount - a.r.reviewCount || b.score - a.score)
    : mode === "nearest" || !list.some((x) => x.r.reviewCount) ? [...list].sort((a, b) => (a.km ?? 1e9) - (b.km ?? 1e9) || b.score - a.score) : list;
  const matching = food ? rows.filter(wish.test) : rows;
  const scope = hasPlace ? applyFilter(rows, anywhere) : rows;
  const inScope = new Set(scope.map((r) => r.id));
  let picks = recommend(matching.filter((r) => inScope.has(r.id)), loc, nearbyOnly, now);
  let elsewhere = false;
  if (!picks.length && food && matching.length) { picks = recommend(matching, loc, false, now); elsewhere = true; }
  let alternatives: string[] = [];
  if (!picks.length) {
    const near = recommend(scope, loc, nearbyOnly, now).map((x) => x.r);
    const pool = (near.length ? near : rows).map(foodHay);
    alternatives = FOODS.filter((f) => !wish.foods.includes(f) && pool.some((hay) => starts(hay, f.match))).map((f) => foodLabel(f, lang)).slice(0, 6);
  }
  const single = (explicit || mode === "nearest") && !/\b(restaurants|places|options|restoranlar|yerler|mekanlar)/.test(q);
  return { ...base, picks: order(picks).slice(0, single ? 1 : 5), elsewhere, alternatives, needsLocation: false };
}

/** The listed places that serve the food named in the text, or null when no known food was named. */
export function foodMatches<T extends RestaurantWithStats>(text: string, rows: T[], lang: Lang): T[] | null {
  const wish = readFood(text, lang);
  return wish.foods.length ? rows.filter(wish.test) : null;
}

/**
 * Listed places like the one asked for: first those serving the same food (`kind` names it for a brand),
 * then those of the same family of food. Empty when the list has nothing alike.
 */
export function similarPlaces<T extends RestaurantWithStats>(text: string, rows: T[], lang: Lang, kind?: string): T[] {
  const asked = kind ? FOODS.filter((f) => f.key === kind) : readFood(text, lang).foods;
  const serving = (foods: typeof FOODS) => rows.filter((r) => { const hay = foodHay(r); return foods.some((f) => starts(hay, f.match)); });
  const same = serving(asked);
  if (same.length || !asked.length) return same;
  const groups = new Set(asked.map((f) => GROUPS[f.key]).filter(Boolean));
  return serving(FOODS.filter((f) => groups.has(GROUPS[f.key])));
}

/** Find a Restaurant: a city, suburb, restaurant name or cuisine, typed or chosen; only real listed places. */
export function findRestaurants(text: string, rows: RestaurantWithStats[], area: Area, loc: { lat: number; lng: number } | null, lang: Lang): EatPick[] {
  const wish = readFood(text, lang);
  const p = wish.p;
  const spoken = !!(p.city || p.state || p.suburb);
  const inArea = applyFilter(rows, {
    category: "all", terms: [], wantsNearby: false, state: p.state,
    country: spoken ? "AU" : area.city ? area.country : undefined,
    city: spoken ? p.city : area.city || undefined,
    suburb: spoken ? p.suburb : area.suburb || undefined,
  });
  const said = fold(text);
  const named = inArea.filter((r) => { const n = fold(r.name); return n.length > 2 && said.includes(n); });
  const byWords = inArea.filter((r) => matchesCategory(r, p.category) && matchesTerms(r, p.terms));
  const byFood = wish.foods.length ? inArea.filter(wish.test) : [];
  const list = named.length ? named : [...new Set([...byWords, ...byFood])];
  return recommend(list, loc, false).sort((a, b) => (a.km ?? 1e9) - (b.km ?? 1e9) || a.r.name.localeCompare(b.r.name));
}

/** Find Nearby Restaurants: listed places with a map position, closest first; `near` is false when none is within reach. */
export function nearbyRestaurants(rows: RestaurantWithStats[], loc: { lat: number; lng: number }): { picks: EatPick[]; near: boolean } {
  const all = recommend(rows, loc, false).filter((x) => x.km != null).sort((a, b) => a.km! - b.km!);
  const within = all.filter((x) => x.km! <= NEARBY_KM);
  return within.length ? { picks: within.slice(0, 10), near: true } : { picks: all.slice(0, 5), near: false };
}

const EN = {
  title: "What Can I Eat Today?",
  desc: "Press, say what you feel like eating, and EYVOYA reads out the best reviewed places near you.",
  prompt: "I'm listening. What would you like to eat today?",
  listening: "Listening. Press again when you have finished speaking.",
  processing: "Processing what you said.",
  responding: "Responding.",
  btnListening: "LISTENING… PRESS TO FINISH", btnProcessing: "PROCESSING…", btnResponding: "RESPONDING…",
  stop: "Stop",
  stopped: "Stopped.",
  notHeard: "I didn't catch that. Press the button and try again, or type what you would like.",
  noMic: "Voice input could not start. Please allow the microphone, or type what you would like to eat.",
  typeLabel: "Or type what you would like to eat", typeHint: "e.g. kebab, cafe, vegetarian", find: "Find food",
  needLoc: "Tell me a food, for example kebab or pizza. To find places near you, use My Location and press Find Nearby Restaurants.",
  found: "I found {n} listed places{food}{where}.",
  foundOne: "I found one listed place{food}{where}.",
  bestOne: "The highest rated listed place{food}{where} is:",
  nearestOne: "The closest listed place{food}{where} is:",
  elsewhere: "I could not find anything{food}{where}. These listed places{food} are in other areas:",
  noneFood: "I could not find any listed restaurant{food}{where}.",
  tryAlt: "You could try: {list}.",
  tryAltTitle: "Try another food",
  locHint: "Use My Location to hear how far each one is.",
  unrated: "None of these has an approved review yet, so I cannot say which is rated highest.",
  call: "Call", phone: "Phone", phoneNone: "Phone number not listed", menu: "Menu",
  distNone: "Distance not available", distShare: "Use My Location to see the distance",
  none: "There are no listed restaurants{food}{where} yet. Try another area.",
  near: " within {km} kilometres of you",
  forFood: " for {food}", inWhere: " in {where}",
  end: "Open a card for reviews, or press a directions button.",
  latest: "Latest reviews", walk: "Walking directions", drive: "Driving directions",
  results: "Recommended for you",
};
export type EatCopy = typeof EN;
const TR: EatCopy = {
  ...EN,
  title: "Bugün Ne Yesem?",
  desc: "Basın, canınızın ne çektiğini söyleyin; EYVOYA size yakın, en iyi yorumlanan yerleri sesli okusun.",
  prompt: "Dinliyorum. Bugün ne yemek istersiniz?",
  listening: "Dinliyorum. Konuşmanız bitince tekrar basın.",
  processing: "Söyledikleriniz işleniyor.",
  responding: "Yanıtlıyorum.",
  btnListening: "DİNLİYORUM… BİTİRMEK İÇİN BASIN", btnProcessing: "İŞLENİYOR…", btnResponding: "YANITLIYORUM…",
  stop: "Durdur",
  stopped: "Durduruldu.",
  notHeard: "Anlayamadım. Düğmeye basıp tekrar deneyin veya ne istediğinizi yazın.",
  noMic: "Sesli giriş başlatılamadı. Lütfen mikrofona izin verin veya ne yemek istediğinizi yazın.",
  typeLabel: "Veya ne yemek istediğinizi yazın", typeHint: "örn. kebap, kafe, vejetaryen", find: "Yemek bul",
  needLoc: "Bana bir yemek söyleyin, örneğin kebap veya pizza. Size yakın yerleri bulmak için Konumum bölümünde Yakındaki Restoranları Bul'a basın.",
  found: "{where}{food} {n} kayıtlı yer buldum.",
  foundOne: "{where}{food} bir kayıtlı yer buldum.",
  bestOne: "{where}{food} en yüksek puanlı kayıtlı yer:",
  nearestOne: "{where}{food} en yakın kayıtlı yer:",
  elsewhere: "{where}{food} bir yer bulamadım. Listedeki uygun yerler başka bölgelerde:",
  noneFood: "{where}{food} kayıtlı restoran bulamadım.",
  tryAlt: "Şunları deneyebilirsiniz: {list}.",
  tryAltTitle: "Başka bir yemek deneyin",
  locHint: "Mesafeleri duymak için Konumum bölümünü kullanın.",
  unrated: "Bunların hiçbirinin henüz onaylanmış yorumu yok, bu yüzden hangisinin en yüksek puanlı olduğunu söyleyemem.",
  call: "Ara", phone: "Telefon", phoneNone: "Telefon numarası kayıtlı değil", menu: "Menü",
  distNone: "Mesafe bilinmiyor", distShare: "Mesafeyi görmek için Konumum bölümünü kullanın",
  none: "Henüz{where}{food} kayıtlı restoran yok. Başka bir bölge deneyin.",
  near: " size {km} kilometre içinde",
  forFood: " {food} için", inWhere: " {where} bölgesinde",
  end: "Yorumlar için bir kartı açın veya yol tarifi düğmesine basın.",
  latest: "Son yorumlar", walk: "Yürüyüş yol tarifi", drive: "Araç yol tarifi",
  results: "Size önerilenler",
};
export const eatCopy = (lang: Lang): EatCopy => (lang === "tr" ? TR : lang === "en" ? EN : { ...EN, ...EAT_L[lang] });
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));
export const eatFill = fill;

export const eatRating = (r: RestaurantWithStats, lang: Lang) => {
  return r.avgRating == null ? t("noReviews", {}, lang) : t("rated", { avg: r.avgRating.toFixed(1), n: r.reviewCount }, lang);
};
export const eatKm = (km: number, lang: Lang) => t("kmAway", { km: km.toFixed(1) }, lang);
/** Up to three places read out with only their real name, cuisine, rating, distance and address. */
export const listSpeech = (picks: EatPick[], lang: Lang) => picks.slice(0, 3).map(({ r, km }, i) =>
  `${i + 1}. ${r.name}, ${r.cuisine}. ${eatRating(r, lang)}.${km != null ? ` ${eatKm(km, lang)}.` : ""} ${t("address", {}, lang)}: ${r.address}.`).join(" ");

/** The spoken answer: only names, ratings, distances and addresses that exist in the list. */
export function eatSpeech(a: EatAnswer, lang: Lang) {
  const c = eatCopy(lang);
  if (a.needsLocation) return c.needLoc;
  const food = a.food ? fill(c.forFood, { food: a.food }) : "";
  const where = a.where ? fill(c.inWhere, { where: a.where }) : a.nearbyOnly ? fill(c.near, { km: NEARBY_KM }) : "";
  const alt = a.alternatives.length ? ` ${fill(c.tryAlt, { list: a.alternatives.join(", ") })}` : "";
  if (!a.picks.length) return `${fill(a.food ? c.noneFood : c.none, { food, where }).trim()}${alt}`;
  const one = a.picks.length === 1;
  const head = fill(a.elsewhere ? c.elsewhere : one && a.mode === "best" && a.picks[0]!.r.reviewCount ? c.bestOne : one && a.mode === "nearest" && a.picks[0]!.km != null ? c.nearestOne : one ? c.foundOne : c.found, { n: a.picks.length, food, where }).trim();
  const notes = `${a.mode === "best" && !a.picks.some((x) => x.r.reviewCount) ? ` ${c.unrated}` : ""}${a.noLocation ? ` ${c.locHint}` : ""}`;
  return `${head} ${listSpeech(a.picks, lang)}${notes} ${c.end}`;
}
