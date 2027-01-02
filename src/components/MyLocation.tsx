import { useRef, useState } from "react";
import { Loader2, MapPin, Navigation, Pause, Play, Search, Square } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlaceCard } from "@/components/PlaceCard";
import { COUNTRIES, findCity } from "@/lib/locations";
import { getLang, useLang, useT } from "@/lib/i18n";
import type { CurrentLocation } from "@/lib/current-location";
import { restaurantsQuery } from "@/lib/restaurants";
import type { useSpeaker } from "@/lib/use-voice";
import { eatCopy, findRestaurants, listSpeech, nearbyRestaurants, NEARBY_KM, type Area, type EatPick } from "@/lib/eat-today";
import { fillCopy, homeCopy } from "@/lib/home-copy";

/** My Location: find listed restaurants near the visitor, or by city, suburb, name or cuisine. */
export function MyLocation({ location, locate, say, speaker, onStart, disabled }: {
  location: CurrentLocation | null;
  /** Asks the browser for GPS; resolves to null when it is refused. */
  locate: () => Promise<CurrentLocation | null>;
  say: (text: string) => Promise<unknown>;
  speaker: ReturnType<typeof useSpeaker>;
  onStart: () => void;
  disabled: boolean;
}) {
  const lang = useLang();
  const c = homeCopy(lang);
  const tr = useT();
  const queryClient = useQueryClient();
  const [area, setArea] = useState<Area>({ country: "AU", city: "", suburb: "" });
  const [text, setText] = useState("");
  const [picks, setPicks] = useState<EatPick[] | null>(null);
  const [status, setStatus] = useState("");
  const [locating, setLocating] = useState(false);
  /** True while this section's own answer is being read, so its Pause and Stop buttons show. */
  const [reading, setReading] = useState(false);
  const run = useRef(0);
  const cardsRef = useRef<HTMLDivElement>(null);

  const answer = async (list: EatPick[], head: string) => {
    const id = ++run.current;
    setPicks(list);
    const msg = list.length ? `${head} ${listSpeech(list, getLang())} ${eatCopy(getLang()).end}` : head;
    setStatus(head);
    requestAnimationFrame(() => cardsRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
    setReading(true);
    await say(msg);
    if (run.current === id) setReading(false);
  };

  const nearby = async () => {
    onStart();
    setLocating(true); setStatus(homeCopy(getLang()).getting);
    const loc = await locate();
    setLocating(false);
    const h = homeCopy(getLang());
    if (!loc) { setPicks(null); setStatus(h.locFail); void say(h.locFail); return; }
    const rows = await queryClient.ensureQueryData(restaurantsQuery);
    const found = nearbyRestaurants(rows, loc);
    await answer(found.picks, !found.picks.length ? h.nearEmpty : fillCopy(found.near ? h.nearFound : h.nearNone, { n: found.picks.length, km: NEARBY_KM }));
  };

  const find = async (a: Area, words: string) => {
    onStart();
    const rows = await queryClient.ensureQueryData(restaurantsQuery);
    const list = findRestaurants(words, rows, a, location, getLang());
    const h = homeCopy(getLang());
    await answer(list.slice(0, 20), list.length ? fillCopy(h.findFound, { n: list.length }) : h.findNone);
  };
  const choose = (a: Area) => { setArea(a); void find(a, text); };
  const stop = () => { run.current++; speaker.stop(); setReading(false); };

  const suburbs = area.city ? findCity(area.country, area.city)?.suburbs ?? [] : [];
  const box = "space-y-3 rounded-xl border-2 border-loc bg-card p-4 text-start";

  return (
    <section aria-labelledby="loc-title" className="space-y-4 rounded-2xl border-2 border-loc bg-loc-soft p-4 text-center sm:p-6">
      <h2 id="loc-title" className="flex items-center justify-center gap-2 text-2xl font-bold text-loc"><MapPin aria-hidden="true" /> {c.locTitle}</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={box}>
          <h3 className="text-xl font-bold text-loc">{c.nearTitle}</h3>
          <p id="near-why">{c.nearWhy}</p>
          <Button size="lg" aria-describedby="near-why" className="min-h-16 w-full whitespace-normal bg-loc text-lg text-primary-foreground hover:bg-loc/90" disabled={locating || disabled} onClick={() => void nearby()}>
            {locating ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Navigation aria-hidden="true" />} {locating ? c.getting : c.nearTitle}
          </Button>
          {location && <p className="font-semibold">{c.locReady}</p>}
        </div>
        <form className={box} role="search" aria-labelledby="find-title" onSubmit={(e) => { e.preventDefault(); void find(area, text); }}>
          <h3 id="find-title" className="text-xl font-bold text-loc">{c.findTitle}</h3>
          <p>{c.findWhy}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="loc-city" className="block font-semibold">{c.city}</label>
              <select id="loc-city" className="min-h-12 w-full rounded-md border-2 bg-card px-3 text-lg" value={area.city ? `${area.country}|${area.city}` : ""}
                onChange={(e) => { const [country = "AU", city = ""] = e.target.value.split("|"); choose({ country, city, suburb: "" }); }}>
                <option value="">{c.anyCity}</option>
                {COUNTRIES.filter((k) => k.available).map((k) => (
                  <optgroup key={k.code} label={k.name}>
                    {k.cities.map((city) => <option key={city.name} value={`${k.code}|${city.name}`}>{city.name}</option>)}
                  </optgroup>
                ))}
              </select>
            </div>
            {suburbs.length > 0 && (
              <div>
                <label htmlFor="loc-suburb" className="block font-semibold">{c.suburb}</label>
                <select id="loc-suburb" className="min-h-12 w-full rounded-md border-2 bg-card px-3 text-lg" value={area.suburb} onChange={(e) => choose({ ...area, suburb: e.target.value })}>
                  <option value="">{c.anySuburb}</option>
                  {suburbs.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}
          </div>
          <div>
            <label htmlFor="q" className="block font-semibold">{c.nameLabel}</label>
            <Input id="q" value={text} onChange={(e) => setText(e.target.value)} placeholder={c.nameHint} className="min-h-12 border-2 bg-card text-lg" />
          </div>
          <Button type="submit" size="lg" className="min-h-12 w-full bg-loc text-primary-foreground hover:bg-loc/90" disabled={disabled}>
            <Search aria-hidden="true" /> {c.search}
          </Button>
        </form>
      </div>

      {reading && speaker.speaking && (
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="outline" size="lg" className="min-h-12 border-2 border-loc bg-card" onClick={speaker.paused ? speaker.resume : speaker.pause}>
            {speaker.paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />} {speaker.paused ? tr("resumeReading") : tr("pauseReading")}
          </Button>
          <Button variant="outline" size="lg" className="min-h-12 border-2 border-loc bg-card" onClick={stop}>
            <Square aria-hidden="true" /> {tr("stopReading")}
          </Button>
        </div>
      )}
      <p role="status" aria-live={speaker.speaking ? "off" : "polite"} className="mx-auto min-h-7 max-w-xl font-semibold">{status}</p>

      {picks && picks.length > 0 && (
        <div ref={cardsRef} className="space-y-3 text-start">
          <h3 className="text-xl font-bold text-loc">{c.cardsTitle}</h3>
          <ol className="grid gap-4 lg:grid-cols-2">
            {picks.map((p, i) => <li key={p.r.id}><PlaceCard pick={p} index={i} tone="loc" location={location} say={say} /></li>)}
          </ol>
        </div>
      )}
    </section>
  );
}
