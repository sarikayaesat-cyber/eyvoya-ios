// My Places: "I Want to Go" and "Recently Visited". Favourites keep their own store in voice-extras.
import { useSyncExternalStore } from "react";
import type { Lang } from "@/lib/i18n";
import { clearFavourites, favouriteIds, fill, norm, syncFavourites } from "@/lib/voice-extras";
import { PLACES_L } from "@/lib/copy-langs";

export const RECENT_MAX = 5;
export type PlaceKind = "want_to_go" | "recent";
export type Entry = { id: string; at: number };

/** Newest first, no duplicates, never more than five. */
export const pushRecent = (list: Entry[], id: string, at = Date.now()): Entry[] =>
  [{ id, at }, ...list.filter((e) => e.id !== id)].slice(0, RECENT_MAX);
/** Joins two lists, keeping the newest entry for each place. Nothing is dropped unless `max` is given. */
export function mergeEntries(a: Entry[], b: Entry[], max?: number): Entry[] {
  const byId = new Map<string, number>();
  for (const e of [...a, ...b]) byId.set(e.id, Math.max(byId.get(e.id) ?? 0, e.at));
  const out = [...byId].map(([id, at]) => ({ id, at })).sort((x, y) => y.at - x.at);
  return max ? out.slice(0, max) : out;
}

const EN = {
  title: "My Places",
  favTitle: "My Favourites", wantTitle: "I Want to Go", recentTitle: "Recently Visited",
  favEmpty: "No favourites yet. Press the heart on any restaurant to save it here.",
  wantEmpty: "Nothing planned yet. Press “I want to go” on any restaurant to save it here.",
  recentEmpty: "The last five places you open will appear here.",
  guestNote: "You are not signed in, so your places are saved on this device only and will not appear on another device.",
  signIn: "Sign in to keep them with your account",
  accountNote: "Your places are saved to your account.",
  favShort: "Favourite", wantShort: "I want to go",
  addWant: "Add {name} to I Want to Go", removeWant: "Remove {name} from I Want to Go",
  wantAdded: "{name} added to your I Want to Go list.", wantRemoved: "{name} removed from your I Want to Go list.",
  open: "Open {name}",
  favList: "Your favourites are: {names}.", wantList: "Your I Want to Go places are: {names}.", recentList: "Your recently visited places are: {names}.",
  noFav: "You have no favourites yet.", noWant: "Your I Want to Go list is empty.", noRecent: "You have not opened any places yet.",
  openBelow: "Open one below.",
  whichWant: "Which place? Open a business card first, or say its name, for example: add Green Spoon Cafe to my want to go list.",
};
type Copy = typeof EN;
export type PlacesCopy = Copy;
const TR: Copy = {
  title: "Yerlerim",
  favTitle: "Favorilerim", wantTitle: "Gitmek İstiyorum", recentTitle: "Son Ziyaret Edilenler",
  favEmpty: "Henüz favoriniz yok. Kaydetmek için herhangi bir restoranda kalbe basın.",
  wantEmpty: "Henüz planlanan yer yok. Kaydetmek için herhangi bir restoranda “Gitmek istiyorum”a basın.",
  recentEmpty: "Açtığınız son beş yer burada görünür.",
  guestNote: "Giriş yapmadınız; yerleriniz yalnızca bu cihazda saklanır ve başka bir cihazda görünmez.",
  signIn: "Hesabınızda saklamak için giriş yapın",
  accountNote: "Yerleriniz hesabınıza kaydedilir.",
  favShort: "Favori", wantShort: "Gitmek istiyorum",
  addWant: "{name} Gitmek İstiyorum listesine ekle", removeWant: "{name} Gitmek İstiyorum listesinden çıkar",
  wantAdded: "{name} Gitmek İstiyorum listenize eklendi.", wantRemoved: "{name} Gitmek İstiyorum listenizden çıkarıldı.",
  open: "{name} aç",
  favList: "Favorileriniz: {names}.", wantList: "Gitmek istediğiniz yerler: {names}.", recentList: "Son ziyaret ettiğiniz yerler: {names}.",
  noFav: "Henüz favoriniz yok.", noWant: "Gitmek İstiyorum listeniz boş.", noRecent: "Henüz bir yer açmadınız.",
  openBelow: "Aşağıdan birini açın.",
  whichWant: "Hangi yer? Önce bir işletme kartı açın veya adını söyleyin, örneğin: Green Spoon Cafe'yi gitmek istiyorum listeme ekle.",
};
export const placesCopy = (lang: Lang): Copy => (lang === "tr" ? TR : lang === "en" ? EN : { ...EN, ...PLACES_L[lang] });

export type PlacesCommand = { list: "want" | "recent" | "all"; action: "list" | "add" | "remove" };
/** "Open my want to go list", "recently visited", "my places", "add … to my want to go list". */
export function placesAction(s: string): PlacesCommand | null {
  const n = norm(s);
  const add = /\b(add|save|put|ekle|kaydet)\b/.test(n);
  const remove = /\b(remove|delete|take off|cikar|sil)\b/.test(n);
  if (/\b(want to go|planned|gitmek ist\w*)\b/.test(n)) {
    if (remove) return { list: "want", action: "remove" };
    if (add) return { list: "want", action: "add" };
    // "I want to go to Esat Cafe" is a search, not a request for the list.
    if (/\b(list\w*|places|yerler\w*)\b/.test(n) || /^(open|show|read|tell|ac|goster)\b/.test(n) || /\b(ac|goster)$/.test(n)) return { list: "want", action: "list" };
    return null;
  }
  if (/\b(recent\w*|last (five |5 )?(places|visited)|places i visited|son ziyaret\w*|son yerler\w*)\b/.test(n)) return { list: "recent", action: "list" };
  if (/\b(my places|saved places|yerlerim|kayitli yerler\w*)\b/.test(n)) return { list: "all", action: "list" };
  return null;
}

const KEYS: Record<PlaceKind, string> = { want_to_go: "eyvoya-want-to-go", recent: "eyvoya-recent-places" };
const KINDS: PlaceKind[] = ["want_to_go", "recent"];
const state: Record<PlaceKind, Entry[]> = { want_to_go: [], recent: [] };
let ids: Record<PlaceKind, string[]> = { want_to_go: [], recent: [] };
let loaded = false;
let accountId: string | null = null;
const subs = new Set<() => void>();
const load = () => {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  for (const k of KINDS) {
    try {
      const raw = JSON.parse(localStorage.getItem(KEYS[k]) ?? "[]") as unknown;
      state[k] = Array.isArray(raw) ? raw.filter((e): e is Entry => !!e && typeof (e as Entry).id === "string" && typeof (e as Entry).at === "number") : [];
    } catch { state[k] = []; }
  }
  ids = { want_to_go: state.want_to_go.map((e) => e.id), recent: state.recent.map((e) => e.id) };
};
const save = (k: PlaceKind) => {
  try { localStorage.setItem(KEYS[k], JSON.stringify(state[k])); } catch { /* storage unavailable */ }
  ids = { ...ids, [k]: state[k].map((e) => e.id) };
  subs.forEach((f) => f());
};
const db = async () => (await import("@/integrations/supabase/client")).supabase;
const row = (uid: string, kind: PlaceKind, e: Entry) => ({ user_id: uid, restaurant_id: e.id, kind, saved_at: new Date(e.at).toISOString() });

/** Signed-in visitors keep their places in their account; places saved on this device are merged in, never removed. */
export async function syncPlaces(userId: string | null) {
  load(); accountId = userId;
  await syncFavourites(userId);
  if (!userId) return;
  const supabase = await db();
  const { data, error } = await supabase.from("user_places").select("restaurant_id, kind, saved_at").eq("user_id", userId);
  if (error) return;
  for (const k of KINDS) {
    const remote = (data ?? []).filter((r) => r.kind === k).map((r) => ({ id: r.restaurant_id, at: Date.parse(r.saved_at) }));
    const local = state[k];
    state[k] = mergeEntries(remote, local, k === "recent" ? RECENT_MAX : undefined);
    save(k);
    const push = k === "recent" ? state[k] : local.filter((e) => !remote.some((r) => r.id === e.id));
    if (push.length) await supabase.from("user_places").upsert(push.map((e) => row(userId, k, e)), { onConflict: "user_id,restaurant_id,kind" });
    if (k === "recent") {
      const old = remote.filter((r) => !state[k].some((e) => e.id === r.id)).map((r) => r.id);
      if (old.length) await supabase.from("user_places").delete().eq("user_id", userId).eq("kind", "recent").in("restaurant_id", old);
    }
  }
}

/** Empties the saved places on this device. Only for a visitor who has just deleted their account. */
export function clearDevicePlaces() {
  accountId = null;
  clearFavourites();
  for (const k of KINDS) { state[k] = []; save(k); }
}

export function toggleWant(id: string): boolean {
  load();
  const on = !ids.want_to_go.includes(id);
  const entry = { id, at: Date.now() };
  state.want_to_go = on ? [entry, ...state.want_to_go] : state.want_to_go.filter((e) => e.id !== id);
  save("want_to_go");
  const uid = accountId;
  if (uid) void db().then((supabase) => on
    ? supabase.from("user_places").upsert(row(uid, "want_to_go", entry), { onConflict: "user_id,restaurant_id,kind" })
    : supabase.from("user_places").delete().eq("user_id", uid).eq("kind", "want_to_go").eq("restaurant_id", id));
  return on;
}

/** Called whenever a restaurant's page is opened. */
export function recordVisit(id: string) {
  load();
  const before = state.recent;
  const entry = { id, at: Date.now() };
  state.recent = pushRecent(before, id, entry.at);
  save("recent");
  const uid = accountId;
  if (!uid) return;
  const dropped = before.filter((e) => !state.recent.some((x) => x.id === e.id)).map((e) => e.id);
  void db().then(async (supabase) => {
    await supabase.from("user_places").upsert(row(uid, "recent", entry), { onConflict: "user_id,restaurant_id,kind" });
    if (dropped.length) await supabase.from("user_places").delete().eq("user_id", uid).eq("kind", "recent").in("restaurant_id", dropped);
  });
}

export const placeIds = (k: PlaceKind) => { load(); return ids[k]; };
const EMPTY: string[] = [];
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const usePlaceIds = (k: PlaceKind) => useSyncExternalStore(subscribe, () => placeIds(k), () => EMPTY);

/** What EYVOYA says for "open my favourites", "my want to go list", "recently visited" or "my places". */
export function describePlaces(which: "fav" | "want" | "recent" | "all", rows: { id: string; name: string }[], lang: Lang): string {
  const c = placesCopy(lang);
  const names = (list: string[]) => list.map((id) => rows.find((r) => r.id === id)?.name).filter(Boolean).join(", ");
  const one = (list: string[], some: string, none: string) => { const n = names(list); return n ? fill(some, { names: n }) : none; };
  const parts = {
    fav: one(favouriteIds(), c.favList, c.noFav),
    want: one(placeIds("want_to_go"), c.wantList, c.noWant),
    recent: one(placeIds("recent"), c.recentList, c.noRecent),
  };
  return which === "all" ? `${parts.fav} ${parts.want} ${parts.recent} ${c.openBelow}` : `${parts[which]} ${c.openBelow}`;
}
