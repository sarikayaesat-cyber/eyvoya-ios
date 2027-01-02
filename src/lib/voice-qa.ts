import { matchesTerms, parseVoiceQuery, ratingText, restaurantSpeech, type RestaurantWithStats } from "./restaurants";
import { getLang, t } from "./i18n";
import { fillCopy, homeCopy } from "./home-copy";

/**
 * Free, database-only voice question answering. Every fact spoken comes from the
 * loaded restaurant rows and their approved reviews — nothing is invented.
 */
export type QaAnswer = { speech: string; query: string; matches: RestaurantWithStats[] };

const QA_WORDS = new Set(
  "feedback review reviews reviewed customer customers about tell say says said people opinion opinions think rated rating ratings top highest highly which who has have serve serves serving offer offers dessert desserts sweet sweets do does".split(" "),
);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();

const rated = (list: RestaurantWithStats[]) =>
  [...list].sort((a, b) => (b.avgRating ?? -1) - (a.avgRating ?? -1) || b.reviewCount - a.reviewCount);

function reviewSnippets(list: RestaurantWithStats[]) {
  const withReviews = rated(list).filter((r) => r.reviewCount > 0).slice(0, 3);
  if (!withReviews.length) return homeCopy(getLang()).noApproved;
  return withReviews
    .map((r) => {
      const rv = r.reviews.slice(0, 2).map((v) => `${t("gaveStars", { name: v.author_name, n: v.rating })} ${v.body}`).join(" ");
      return `${r.name}. ${ratingText(r.avgRating, r.reviewCount)}. ${rv}`;
    })
    .join(" ");
}

export function answerQuestion(text: string, restaurants: RestaurantWithStats[]): QaAnswer | null {
  const lower = norm(text);
  if (!lower) return null;
  // Spoken answers use the listener's language; restaurant names and reviews stay as written.
  const c = homeCopy(getLang());
  const ASK_AGAIN = ` ${c.askAgain}`;

  // 1. A restaurant named directly, e.g. "Tell me about Green Spoon Cafe".
  const named = restaurants.filter((r) => {
    const n = norm(r.name);
    return n.length > 2 && (lower.includes(n) || lower.includes(n.replace(/^the /, "")));
  });
  const r = named.length === 1 ? named[0] : undefined;
  if (r) {
    return { speech: restaurantSpeech(r, true) + ASK_AGAIN, query: r.name, matches: [r] };
  }

  const wantsReviews = /\b(feedback|reviews?|opinions?|people say|customers? say|what do people think)\b/.test(lower);
  const wantsBest = /\b(best|top|highest|highly rated|top rated|best rated)\b/.test(lower);
  const wantsDessert = /\b(desserts?|sweets?)\b/.test(lower);
  if (!wantsReviews && !wantsBest && !wantsDessert) return null;

  const terms = parseVoiceQuery(lower).terms.filter((t) => !QA_WORDS.has(t));
  let list = restaurants.filter((r) => matchesTerms(r, terms));
  if (wantsDessert) list = list.filter((r) => (r.desserts ?? "").trim().length > 0);
  const query = terms.join(" ");

  if (!list.length) {
    return { speech: `${c.qaNone}${ASK_AGAIN}`, query, matches: [] };
  }

  if (wantsDessert) {
    const top = list.slice(0, 4).map((r) => `${r.name}: ${r.desserts}.`).join(" ");
    return { speech: `${fillCopy(c.qaDesserts, { n: list.length })} ${top}${ASK_AGAIN}`, query, matches: list };
  }

  if (wantsReviews && !wantsBest) {
    return { speech: `${c.qaFeedback} ${reviewSnippets(list)}${ASK_AGAIN}`.slice(0, 2900), query, matches: list };
  }

  const ranked = rated(list).filter((r) => r.avgRating != null);
  if (!ranked.length) return { speech: `${c.qaNoRank}${ASK_AGAIN}`, query, matches: list };
  const top = ranked.slice(0, 3).map((r, i) => `${i + 1}. ${r.name}, ${r.cuisine}. ${ratingText(r.avgRating, r.reviewCount)}.`).join(" ");
  return { speech: `${c.qaBest} ${top}${ASK_AGAIN}`, query, matches: rated(list) };
}
