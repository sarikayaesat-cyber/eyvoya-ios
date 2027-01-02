export type TravelMode = "walking" | "driving";

// Words in all supported languages. Latin/Greek words match whole words; other scripts match anywhere.
const WALK = ["walk", "walking", "on foot", "yürü", "yürüyerek", "yürüyüş", "yaya", "à pied", "marcher", "marche", "zu fuß", "laufen", "gehen", "caminando", "a pie", "caminar", "a piedi", "camminare", "步行", "走路", "पैदल", "περπάτημα", "με τα πόδια", "περπατώντας", "سيرا", "مشيا", "المشي", "مشي"];
const DRIVE = ["drive", "driving", "car", "araba", "arabayla", "araçla", "voiture", "conduire", "en voiture", "auto", "mit dem auto", "fahren", "coche", "en coche", "conducir", "carro", "in macchina", "macchina", "in auto", "guidare", "开车", "驾车", "गाड़ी", "गाडी", "कार", "οδήγηση", "αυτοκίνητο", "με αυτοκίνητο", "سيارة", "بالسيارة", "القيادة"];
const MAP = ["map", "maps", "direction", "directions", "navigate", "navigation", "take me", "how do i get", "route", "harita", "yol tarifi", "götür", "carte", "itinéraire", "karte", "wegbeschreibung", "navigiere", "mapa", "direcciones", "cómo llegar", "llévame", "mappa", "indicazioni", "portami", "地图", "导航", "路线", "नक्शा", "रास्ता", "χάρτης", "οδηγίες", "διαδρομή", "خريطة", "اتجاهات", "الطريق"];
const CANCEL = ["cancel", "stop", "no", "iptal", "dur", "hayır", "annuler", "non", "abbrechen", "nein", "stopp", "cancelar", "annulla", "取消", "停止", "रद्द", "नहीं", "ακύρωση", "όχι", "σταμάτα", "إلغاء", "توقف", "لا"];

const NAV_WORDS = new Set("map maps open please directions direction navigate navigation take me get go to how do i walk walking drive driving car on foot want give route there this restaurant the a an".split(" "));

const has = (text: string, w: string) =>
  /^[\p{Script=Latin}\p{Script=Greek}\s'-]+$/u.test(w) ? new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, "u").test(text) : text.includes(w);
const norm = (t: string) => t.normalize("NFC").toLocaleLowerCase().replace(/\u0307/g, "");

export const isCancelCommand = (text: string) => CANCEL.some((w) => has(norm(text), w));

/** Detects a spoken navigation request in any supported language. Returns null when it is not about maps/directions. */
export function parseNavCommand(text: string): { mode: TravelMode | null; destinationTerms: string[] } | null {
  const lower = norm(text);
  const walking = WALK.some((w) => has(lower, w));
  const driving = DRIVE.some((w) => has(lower, w));
  const nav = walking || driving || MAP.some((w) => has(lower, w));
  if (!nav) return null;
  const mode: TravelMode | null = driving && !walking ? "driving" : walking && !driving ? "walking" : null;
  const destinationTerms = lower
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !NAV_WORDS.has(w));
  return { mode, destinationTerms };
}

export const mapsUrl = (destination: string, mode: TravelMode, hl?: string, origin?: { lat: number; lng: number } | null) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=${mode}${hl ? `&hl=${hl}` : ""}${origin ? `&origin=${encodeURIComponent(`${origin.lat},${origin.lng}`)}` : ""}`;
