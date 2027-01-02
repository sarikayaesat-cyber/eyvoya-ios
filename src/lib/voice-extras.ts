// Extras for the home Press-to-Speak button: EN/TR phrases, favourites (this device only) and fuzzy name matching.
import { useSyncExternalStore } from "react";
import type { Lang } from "@/lib/i18n";
import { saysNo, saysYes } from "@/lib/voice-lang";
import { EXTRAS_L } from "@/lib/copy-langs";
import { editDistance } from "@/lib/hospitality";

const EN = {
  hereResults: "Here are your results.",
  summary: "Your request",
  isCorrect: "Did you mean {name}? Is this correct? Press Yes or No, or press the microphone and say yes or no.",
  yes: "Yes", no: "No",
  tryAgain: "Okay. Please press the microphone and say the name again.",
  repeat: "Repeat last answer",
  nothingToRepeat: "There is nothing to repeat yet.",
  suggestions: "Try saying",
  examples: ["My favourite places", "Find vegetarian cafes near me", "Show me cafes in Victoria Park", "I want to go to Esat Cafe"],
  /** Spoken aloud the moment the microphone button is pressed, before listening starts. */
  pressHint: "Listen up! You can say: ... My favourite places. ... Find vegetarian cafes near me. ... Find kebab restaurants nearby. ... Show me cafes in Victoria Park. ... I want to go to Esat Cafe. ... Tell me my favourite places. ... I'm listening. Please speak now.",
  speakNow: "Please speak now.",
  examplesToggle: "Speak example commands when I press the microphone",
  favourites: "My favourites",
  saveFav: "Save {name} to favourites", removeFav: "Remove {name} from favourites",
  savedFav: "{name} saved to your favourites.", removedFav: "{name} removed from your favourites.",
  noFavs: "You have no favourites yet. Open a voice result and press Save to favourites.",
  favList: "Your favourites are: {names}. Open one below.",
  language: "Language",
  intro: "EYVOYA helps you discover restaurants by voice. Find nearby places, listen to details and real customer reviews, save your favourites, and get walking or driving directions.",
  quickTitle: "Quick actions",
  qFav: "My Favourites", qNearby: "Nearby Restaurants", qVeg: "Vegetarian Cafes", qKebab: "Kebab & Grill", qCafes: "Cafes Nearby", qSuburb: "Restaurants by Suburb",
  suburbHelp: "You can choose your city and suburb in the menus below.",
  askPermission: "EYVOYA needs your permission to use your precise location. Please allow it in the browser prompt.",
  whichFav: "Which place? Open a business card first, or say its name, for example: add Green Spoon Cafe to my favourites.",
};
type Copy = typeof EN;
export type ExtrasCopy = Copy;
const TR: Copy = {
  hereResults: "İşte sonuçlarınız.",
  summary: "İsteğiniz",
  isCorrect: "{name} mi demek istediniz? Doğru mu? Evet veya Hayır'a basın ya da mikrofona basıp evet veya hayır deyin.",
  yes: "Evet", no: "Hayır",
  tryAgain: "Tamam. Lütfen mikrofona basın ve adı tekrar söyleyin.",
  repeat: "Son yanıtı tekrarla",
  nothingToRepeat: "Henüz tekrarlanacak bir yanıt yok.",
  suggestions: "Şunları söylemeyi deneyin",
  examples: ["Favori yerlerim", "Yakınımdaki vejetaryen kafeleri bul", "Victoria Park'taki kafeleri göster", "Esat Cafe'ye gitmek istiyorum"],
  /** Spoken aloud the moment the microphone button is pressed, before listening starts. */
  pressHint: "Dinleyin! Şunları söyleyebilirsiniz: ... Favori yerlerim. ... Yakınımdaki vejetaryen kafeleri bul. ... Yakındaki kebapçıları bul. ... Victoria Park'taki kafeleri göster. ... Esat Cafe'ye gitmek istiyorum. ... Favori yerlerimi söyle. ... Dinliyorum. Lütfen şimdi konuşun.",
  speakNow: "Lütfen şimdi konuşun.",
  examplesToggle: "Mikrofona bastığımda örnek komutları söyle",
  favourites: "Favorilerim",
  saveFav: "{name} favorilere ekle", removeFav: "{name} favorilerden çıkar",
  savedFav: "{name} favorilerinize eklendi.", removedFav: "{name} favorilerinizden çıkarıldı.",
  noFavs: "Henüz favoriniz yok. Bir sesli sonucu açın ve Favorilere ekle'ye basın.",
  favList: "Favorileriniz: {names}. Aşağıdan birini açın.",
  language: "Dil",
  intro: "EYVOYA, restoranları sesle keşfetmenize yardımcı olur. Yakındaki yerleri bulun, ayrıntıları ve gerçek müşteri yorumlarını dinleyin, favorilerinizi kaydedin ve yürüyüş veya araç yol tarifi alın.",
  quickTitle: "Hızlı işlemler",
  qFav: "Favorilerim", qNearby: "Yakındaki Restoranlar", qVeg: "Vejetaryen Kafeler", qKebab: "Kebap & Izgara", qCafes: "Yakındaki Kafeler", qSuburb: "Semte Göre Restoranlar",
  suburbHelp: "Şehrinizi ve semtinizi aşağıdaki menülerden seçebilirsiniz.",
  askPermission: "EYVOYA kesin konumunuzu kullanmak için izninize ihtiyaç duyar. Lütfen tarayıcı isteğinde izin verin.",
  whichFav: "Hangi yer? Önce bir işletme kartı açın veya adını söyleyin, örneğin: Green Spoon Cafe'yi favorilerime ekle.",
};
export const extras = (lang: Lang): Copy => (lang === "tr" ? TR : lang === "en" ? EN : { ...EN, ...EXTRAS_L[lang] });
export const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");

export const norm = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
export const isYes = saysYes;
export const isNo = saysNo;
/** "add this cafe to my favourites" / "remove … from my favourites" / "tell me my favourite places". */
export function favAction(s: string): "add" | "remove" | "list" | null {
  const n = norm(s);
  if (!/\b(favou?rites?|favou?rite places|favori\w*)\b/.test(n)) return null;
  if (/\b(remove|delete|take off|cikar|sil)\b/.test(n)) return "remove";
  if (/\b(add|save|put|ekle|kaydet)\b/.test(n)) return "add";
  return "list";
}

const GENERIC = new Set(["cafe", "restaurant", "restorant", "restoran", "kafe", "the", "bar", "kitchen"]);
/** A likely-but-uncertain business name match, or null. Used only to ask "Is this correct?". */
export function closestName<T extends { name: string }>(text: string, rows: T[]): T | null {
  const said = new Set(norm(text).split(" "));
  let best: T | null = null; let bestScore = 0;
  for (const r of rows) {
    const words = norm(r.name).split(" ").filter((w) => w.length > 2 && !GENERIC.has(w));
    if (!words.length) continue;
    // A name heard one letter off ("Esad" for "Esat") still counts, since the answer is only a question.
    const hits = words.filter((w) => said.has(w) || [...said].some((x) => x.length > 3 && (x.startsWith(w) || w.startsWith(x) || (w.length > 3 && x[0] === w[0] && editDistance(x, w, 1) <= 1)))).length;
    const score = hits / words.length;
    if (score > bestScore) { bestScore = score; best = r; }
  }
  return bestScore >= 0.5 ? best : null;
}

// Favourites live in this browser only; no account or database needed.
const FAV_KEY = "eyvoya-favourites";
let favs: string[] = [];
let loaded = false;
const subs = new Set<() => void>();
const load = () => {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { favs = JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]") as string[]; } catch { favs = []; }
};
const save = () => {
  try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch { /* storage unavailable */ }
  subs.forEach((f) => f());
};
let accountId: string | null = null;
/** Signed-in visitors keep favourites in their account; device favourites are merged in once. */
export async function syncFavourites(userId: string | null) {
  load(); accountId = userId;
  if (!userId) return;
  const { supabase } = await import("@/integrations/supabase/client");
  const { data } = await supabase.from("user_favourites").select("restaurant_id").eq("user_id", userId);
  const remote = (data ?? []).map((r) => r.restaurant_id);
  const missing = favs.filter((id) => !remote.includes(id));
  if (missing.length) await supabase.from("user_favourites").upsert(missing.map((restaurant_id) => ({ user_id: userId, restaurant_id })), { ignoreDuplicates: true });
  favs = [...new Set([...remote, ...favs])];
  save();
}
/** Empties favourites on this device only, after an account is deleted. */
export function clearFavourites() { load(); accountId = null; favs = []; save(); }
export function toggleFavourite(id: string): boolean {
  load();
  const on = !favs.includes(id);
  favs = on ? [...favs, id] : favs.filter((x) => x !== id);
  save();
  if (accountId) {
    const uid = accountId;
    void import("@/integrations/supabase/client").then(({ supabase }) => on
      ? supabase.from("user_favourites").upsert({ user_id: uid, restaurant_id: id }, { ignoreDuplicates: true })
      : supabase.from("user_favourites").delete().eq("user_id", uid).eq("restaurant_id", id));
  }
  return on;
}
export const favouriteIds = () => { load(); return favs; };
const EMPTY: string[] = [];
export const useFavourites = () => useSyncExternalStore(
  (f) => { subs.add(f); return () => subs.delete(f); },
  () => { load(); return favs; },
  () => EMPTY,
);
