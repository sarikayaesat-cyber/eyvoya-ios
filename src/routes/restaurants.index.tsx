import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RestaurantResults } from "@/components/RestaurantResults";
import { useSpeaker } from "@/lib/use-voice";
import { localizeSearch, t, useLang } from "@/lib/i18n";
import { readCurrentLocation, requestCurrentLocation, type CurrentLocation } from "@/lib/current-location";
import { distanceKm, matchesTerms, parseVoiceQuery, ratingText, restaurantsQuery } from "@/lib/restaurants";

export const Route = createFileRoute("/restaurants/")({
  staticData: { sitemap: true },
  validateSearch: (s: Record<string, unknown>): { q?: string | undefined; heard?: string | undefined } => ({ q: typeof s["q"] === "string" ? s["q"] : undefined, heard: typeof s["heard"] === "string" ? s["heard"] : undefined }),
  head: () => ({ meta: [
    { title: "Australian Restaurants — EYVOYA" },
    { name: "description", content: "Browse EYVOYA's restaurants and cafes across Australia, hear their details and reviews, and get walking or driving directions." },
    { property: "og:title", content: "Australian Restaurants — EYVOYA" },
    { property: "og:description", content: "Find restaurants across Australia with accessible listings and read-aloud information." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: RestaurantListing,
});

function RestaurantListing() {
  const search = Route.useSearch();
  const { data: restaurants = [], isLoading } = useQuery(restaurantsQuery);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState<CurrentLocation | null>(null);
  const [locating, setLocating] = useState(false);
  const [status, setStatus] = useState("");
  const speaker = useSpeaker();
  const lang = useLang();
  useEffect(() => { setLocation(readCurrentLocation()); }, []);
  useEffect(() => { setQuery(search.q ?? ""); }, [search.q, search.heard]);
  useEffect(() => {
    if (!search.heard || isLoading) return;
    const { terms } = parseVoiceQuery(localizeSearch(search.q ?? ""));
    const list = restaurants.filter((r) => matchesTerms(r, terms));
    const message = list.length ? `${list.length === 1 ? t("foundOne") : t("foundN", { n: list.length })} ${list.slice(0, 3).map((r) => `${r.name}. ${ratingText(r.avgRating, r.reviewCount)}.`).join(" ")}` : t("noResults", { q: search.heard });
    setStatus(message);
    void speaker.speak(message);
    // Speech is triggered only by a new voice request or completion of the initial read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.heard, search.q, isLoading]);
  const results = useMemo(() => {
    const { terms } = parseVoiceQuery(localizeSearch(query, lang));
    return restaurants.filter((r) => matchesTerms(r, terms))
      .map((r) => ({ r, km: location ? distanceKm(location, r) : null }))
      .sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));
  }, [restaurants, query, lang, location]);
  const locate = async () => {
    setLocating(true);
    try {
      setLocation(await requestCurrentLocation());
      setStatus("Your GPS location is ready. Restaurants are sorted by distance.");
      void speaker.speak("Your GPS location is ready. Restaurants are sorted by distance.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not get your location.";
      setStatus(message);
      void speaker.speak(message);
    } finally { setLocating(false); }
  };
  return (
    <div className="space-y-6">
      <Button asChild variant="outline" size="lg"><Link to="/"><ArrowLeft aria-hidden="true" /> Home</Link></Button>
      <h1 className="text-3xl font-bold">Australian Restaurants</h1>
      <form role="search" className="flex flex-col gap-3 sm:flex-row" onSubmit={(event) => {
        event.preventDefault();
        void speaker.speak(`${results.length} restaurants found. ${results.slice(0, 3).map(({ r }) => r.name).join(". ")}`);
      }}>
        <label htmlFor="browse-query" className="sr-only">Restaurant name, cuisine or area</label>
        <Input id="browse-query" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="e.g. pizza, seafood, Sydney cafes" className="min-h-12 flex-1 border-2 text-lg" />
        <Button size="lg" type="submit"><Search aria-hidden="true" /> Search and read aloud</Button>
      </form>
      <Button variant="outline" size="lg" disabled={locating} onClick={() => void locate()}><MapPin aria-hidden="true" /> {locating ? "Getting location…" : "Sort by nearest to me"}</Button>
      {search.heard && <p className="break-words">{t("youSaid", { text: search.heard })}</p>}
      <p role="status" aria-live={speaker.speaking ? "off" : "polite"}>{status || speaker.error}</p>
      <RestaurantResults results={results} isLoading={isLoading} speak={speaker.speak} />
    </div>
  );
}