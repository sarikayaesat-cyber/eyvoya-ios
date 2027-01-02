// Reporting a review and hiding a reviewer. Hidden choices stay on this device.
import { useSyncExternalStore } from "react";
import { z } from "zod";

export const REPORT_REASONS = ["offensive", "spam", "false", "personal_info", "other"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];
export const reportSchema = z.object({ reviewId: z.string().uuid(), reason: z.enum(REPORT_REASONS) });
/** Reports accepted from one visitor in 24 hours. */
export const REPORT_DAILY_LIMIT = 20;

type Hidden = { authors: string[]; reviews: string[] };
type Hideable = { id: string; user_id: string | null };
const KEY = "eyvoya-hidden-reviews";
const NONE: Hidden = { authors: [], reviews: [] };
const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

let cache: Hidden | null = null;
const subs = new Set<() => void>();
function hidden(): Hidden {
  if (typeof window === "undefined") return NONE;
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Record<keyof Hidden, unknown>> | null;
    cache = { authors: strings(raw?.authors), reviews: strings(raw?.reviews) };
  } catch { cache = NONE; }
  return cache;
}
function save(next: Hidden) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
  subs.forEach((f) => f());
}

export function visibleReviews<T extends Hideable>(reviews: T[], h = hidden()): T[] {
  return reviews.filter((r) => !h.reviews.includes(r.id) && !(r.user_id && h.authors.includes(r.user_id)));
}
/** Hides everything by a reviewer with an account; a guest has no identity, so only that one review is hidden. */
export function hideReviewer(review: Hideable) {
  const h = hidden();
  save(review.user_id ? { ...h, authors: [...new Set([...h.authors, review.user_id])] } : { ...h, reviews: [...new Set([...h.reviews, review.id])] });
}
export const showHiddenReviews = () => save({ authors: [], reviews: [] });
export const useAnyHidden = () => useSyncExternalStore(
  (f) => { subs.add(f); return () => { subs.delete(f); }; },
  () => { const h = hidden(); return h.authors.length + h.reviews.length > 0; },
  () => false,
);
