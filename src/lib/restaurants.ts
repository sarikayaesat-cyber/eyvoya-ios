import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { getLang, t } from "./i18n";
import { approvedReviews } from "./approval";
import { visibleReviews } from "./review-safety";

export type Restaurant = Tables<"restaurants">;
export type Review = Tables<"reviews">;
export type RestaurantWithStats = Restaurant & { avgRating: number | null; reviewCount: number; reviews: Review[] };

export const restaurantsQuery = queryOptions({
  queryKey: ["restaurants"],
  queryFn: async (): Promise<RestaurantWithStats[]> => {
    const { data, error } = await supabase
      .from("restaurants")
      .select("*, reviews(*)")
      .order("name");
    if (error) throw error;
    return (data ?? []).map((r) => {
      const reviews = approvedReviews(r.reviews ?? []).sort((a, b) => b.created_at.localeCompare(a.created_at));
      const avg = reviews.length ? reviews.reduce((s, x) => s + x.rating, 0) / reviews.length : null;
      // Reviews this visitor chose to hide are never shown or read aloud; ratings still count everyone's.
      return { ...r, reviews: visibleReviews(reviews), reviewCount: reviews.length, avgRating: avg };
    });
  },
});

const STOP_WORDS = new Set(
  "find show me search for a an the all every some restaurant restaurants place places food near nearby nearest around close to closest in please i want would like any good best eat looking with that what are is there current location my can could you take get give go shop shops open map maps directions navigation navigate walking driving walk drive".split(" "),
);

export function parseVoiceQuery(transcript: string) {
  const lower = transcript.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/^\s*eyvoya\s+(?=(?:can|could|find|show|please)\b)/, "")
    .replace(/(\b(?:find|show|want|like)\s+(?:(?:me|a|an|some|the)\s+)*)nice(?=\s+restaurants?\b)/g, "$1");
  const wantsNearby = /\b(near|nearby|nearest|close|closest|around me|current location)\b/.test(lower);
  const terms = lower.split(/\s+/).filter((w) => w.length > 1 && !STOP_WORDS.has(w)).map((w) => w === "veggie" || w === "veggies" ? "vegetarian" : w);
  return { terms, wantsNearby };
}

export function matchesTerms(r: Restaurant, terms: string[]) {
  if (!terms.length) return true;
  const hay = `${r.name} ${r.cuisine} ${r.city} ${r.address} ${r.description} ${r.food_categories} ${r.drinks} ${r.desserts}`.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  return terms.every((t) => hay.includes(t) || (t.endsWith("s") && hay.includes(t.slice(0, -1))));
}

/** Prefix used before user reviews when the app speaks another language (reviews are never translated). */
const orig = () => (getLang() === "en" ? "" : `${t("originalReview")} `);

export function reviewsSpeech(reviews: Review[]) {
  if (getLang() !== "en") {
    if (!reviews.length) return `${t("noReviews")}.`;
    return `${t("reviewsCount", { n: reviews.length })} ` +
      reviews.slice(0, 8).map((v, i) => `${t("reviewN", { n: i + 1 })} ${t("gaveStars", { name: v.author_name, n: v.rating })} ${orig()}${v.body}`).join(" ").slice(0, 2900);
  }
  if (!reviews.length) return "There are no reviews yet.";
  return `${reviews.length} review${reviews.length === 1 ? "" : "s"}. ` +
    reviews.slice(0, 8).map((v, i) => `Review ${i + 1}. ${v.author_name} gave ${v.rating} out of 5 stars and said: ${v.body}`).join(" ").slice(0, 2900);
}

export function distanceKm(a: { lat: number; lng: number }, r: Restaurant) {
  if (r.latitude == null || r.longitude == null) return null;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(r.latitude - a.lat);
  const dLng = rad(r.longitude - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(r.latitude)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export function priceLabel(level: number) {
  return ["", "inexpensive", "moderately priced", "expensive", "very expensive"][level] ?? "";
}

export function ratingText(avg: number | null, count: number) {
  if (getLang() !== "en") return avg == null ? t("noReviews") : t("rated", { avg: avg.toFixed(1), n: count });
  if (avg == null) return "No reviews yet";
  return `Rated ${avg.toFixed(1)} out of 5 from ${count} review${count === 1 ? "" : "s"}`;
}

export function restaurantSpeech(r: RestaurantWithStats, withReviews: boolean) {
  if (getLang() !== "en") {
    // Labels are translated; the restaurant's own details stay in their original wording.
    const p = [
      `${r.name}. ${r.cuisine}.`,
      `${ratingText(r.avgRating, r.reviewCount)}.`,
      `${t("address")}: ${r.address}.`,
      r.description,
      r.food_categories && `${t("food")}: ${r.food_categories}.`,
      r.drinks && `${t("drinks")}: ${r.drinks}.`,
      r.desserts && `${t("desserts")}: ${r.desserts}.`,
      r.hours && `${t("hours")}: ${r.hours}.`,
      r.accessibility_notes && `${t("accessibility")}: ${r.accessibility_notes}`,
    ];
    if (withReviews && r.reviews.length) {
      p.push(t("customerReviews"));
      for (const rv of r.reviews.slice(0, 3)) p.push(`${t("gaveStars", { name: rv.author_name, n: rv.rating })} ${orig()}${rv.body}`);
    }
    return p.filter(Boolean).join(" ").slice(0, 2900);
  }
  const parts = [
    `${r.name}. ${r.cuisine} restaurant, ${priceLabel(r.price_level)}.`,
    `${ratingText(r.avgRating, r.reviewCount)}.`,
    `Address: ${r.address}.`,
    r.description,
    r.food_categories && `Food: ${r.food_categories}.`,
    r.drinks && `Drinks: ${r.drinks}.`,
    r.desserts && `Desserts: ${r.desserts}.`,
    r.hours && `Opening hours: ${r.hours}.`,
    r.accessibility_notes && `Accessibility: ${r.accessibility_notes}`,
  ];
  if (withReviews && r.reviews.length) {
    parts.push("Customer reviews.");
    for (const rv of r.reviews.slice(0, 3)) parts.push(`${rv.author_name} gave ${rv.rating} stars and said: ${rv.body}`);
  }
  return parts.filter(Boolean).join(" ").slice(0, 2900);
}
