import { localizeSearch } from "./i18n";
import { parseNavCommand, type TravelMode } from "./navigation";
import { matchesTerms, parseVoiceQuery, type RestaurantWithStats } from "./restaurants";

export type RestaurantVoiceCommand =
  | { kind: "detail"; restaurant: RestaurantWithStats; nav?: TravelMode | "ask" }
  | { kind: "search"; query: string };

const normalize = (text: string) => text.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Resolve only saved names; never turn a single category match into named access. */
export function resolveRestaurantVoiceCommand(text: string, rows: RestaurantWithStats[], explicitOnly = false): RestaurantVoiceCommand | null {
  const lower = normalize(text);
  const query = localizeSearch(text);
  const nav = parseNavCommand(text);
  const explicit = /^(?:please )?(?:show|find|search|open|take me|i (?:want|would like) (?:to (?:go|find)|a)|can you (?:show|find|open)|give me directions)\b/.test(lower) || nav !== null;
  // Review dictation must remain verbatim unless it is clearly a command.
  if (explicitOnly && !explicit) return null;
  if (/\b(?:all|every) (?:the )?restaurants\b/.test(lower)) return { kind: "search", query: "" };
  const named = rows.filter((r) => {
    const name = normalize(r.name);
    return name.length > 2 && (` ${lower} `.includes(` ${name} `));
  });
  const { terms } = parseVoiceQuery(query);
  const matching = named.filter((r) => matchesTerms(r, terms.filter((term) => !["tell", "about", "feedback", "reviews", "review"].includes(term))));
  if (matching.length === 1 && matching[0]) {
    return { kind: "detail", restaurant: matching[0], ...(nav ? { nav: nav.mode ?? "ask" } : {}) };
  }
  if (nav && !terms.length) return null;
  if (explicit) return { kind: "search", query };
  return null;
}