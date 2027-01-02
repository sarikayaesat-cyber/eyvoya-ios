import logo from "@/assets/eyvoya-surfboard-logo.png.asset.json";
import perthCoast from "@/assets/perth-coast.jpg.asset.json";
import { Wave } from "@/components/Wave";
import { heroCopy } from "@/lib/hero-copy";
import { answerQuestion } from "@/lib/voice-qa";
import { closestName, extras, fill, favAction, isNo, isYes, toggleFavourite, useFavourites } from "@/lib/voice-extras";
import { describePlaces, placeIds, placesAction, placesCopy, toggleWant } from "@/lib/my-places";
import { MyPlaces } from "@/components/MyPlaces";
import { EatToday } from "@/components/EatToday";
import { MyLocation } from "@/components/MyLocation";
import { nothingToSearch, pressSearch, rankPlaces, type PressArea, type Ranked } from "@/lib/press-search";
import { describeFilterIn, fillCopy, homeCopy } from "@/lib/home-copy";
import { setLang } from "@/lib/i18n";
import { resolveRestaurantVoiceCommand } from "@/lib/restaurant-voice-command";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { parseNavCommand } from "@/lib/navigation";
import { getLang, LANGS, localizeSearch, t, useLang, useLangChosen, useT } from "@/lib/i18n";
import { handleLanguageRequest } from "@/lib/language-switch";
import { handleTeamQuestion } from "@/lib/team";
import { INTRO_KEY, VOICE_INTRO } from "@/lib/voice-intro";
import { TeamSection } from "@/components/TeamSection";
import { readCurrentLocation, requestCurrentLocation, type CurrentLocation } from "@/lib/current-location";
import { countryByCode } from "@/lib/locations";
import { applyFilter, parseAustralianQuery, parseLocationCommand, STATES, type CategoryId, type Filter, type StateCode } from "@/lib/australia";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { HelpCircle, Loader2, MapPin, Mic, Pause, Play, Repeat, RotateCcw, SkipForward, Square, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RestaurantResults } from "@/components/RestaurantResults";
import { VoiceAssistant } from "@/components/VoiceAssistant";
import { ReviewStatusCheck } from "@/components/ReviewStatusCheck";
import { useRecorder, useSpeaker } from "@/lib/use-voice";
import {
  distanceKm,
  matchesTerms,
  parseVoiceQuery,
  ratingText,
  restaurantsQuery,
  type RestaurantWithStats,
} from "@/lib/restaurants";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "EYVOYA — Discover the World Through Sound" },
      { name: "description", content: "EYVOYA helps blind and visually impaired people find restaurants across Australia by voice and listen to ratings and reviews." },
      { property: "og:title", content: "EYVOYA — Discover the World Through Sound" },
      { property: "og:description", content: "Accessible, voice-first restaurant discovery for blind and visually impaired people." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const queryClient = useQueryClient();
  const { data: restaurants = [], isLoading } = useQuery(restaurantsQuery);
  const [query, setQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [location, setLocation] = useState<CurrentLocation | null>(null);
  const [locating, setLocating] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [heard, setHeard] = useState("");
  /** Business named in the last voice search, shown as its own card. */
  const [picked, setPicked] = useState<RestaurantWithStats | null>(null);
  const speaker = useSpeaker();
  /** Runs when the device hears that the speaker has finished, or that nothing was said. */
  const autoEnd = useRef<() => void>(() => undefined);
  const recorder = useRecorder({ captureAudio: false, onAutoEnd: () => autoEnd.current() });
  /** Each press or Cancel starts a new run; an older run must not speak, listen or show results afterwards. */
  const run = useRef(0);
  /** How many times the microphone reopened by itself in a row; capped so it can never loop. */
  const retries = useRef(0);
  const prompting = useRef(false);
  /** Set by a press during the spoken examples: skip them and listen now. Any other interruption keeps the microphone closed. */
  const skipPrompt = useRef(false);
  const [promptingUi, setPromptingUi] = useState(false);
  const [busy, setBusy] = useState(false);
  /** Places offered after "would you like similar places?"; shown only if the user says yes. */
  const [similar, setSimilar] = useState<{ list: Ranked<RestaurantWithStats>[]; alike: boolean } | null>(null);
  /** The exact list the last voice search found, shown as it was spoken. */
  const [shown, setShown] = useState<Ranked<RestaurantWithStats>[] | null>(null);
  const navigate = useNavigate();
  const lang = useLang();
  const tr = useT();
  const x = extras(lang);
  const h = homeCopy(lang);
  const hero = heroCopy(lang);
  const favIds = useFavourites();
  const [examplesOn, setExamplesOn] = useState(true);
  useEffect(() => { try { if (localStorage.getItem("eyesway-mic-examples") === "off") setExamplesOn(false); } catch { /* ignore */ } }, []);
  const [lastSpoken, setLastSpoken] = useState("");
  const [summary, setSummary] = useState("");
  /** The last business card shown, so "add this cafe to my favourites" knows what "this" is. */
  const lastPicked = useRef<RestaurantWithStats | null>(null);
  useEffect(() => { if (picked) lastPicked.current = picked; }, [picked]);
  const [confirm, setConfirm] = useState<RestaurantWithStats | null>(null);
  /** True while "What Can I Eat Today?" is speaking or listening, so the two microphones never overlap. */
  const [eatBusy, setEatBusy] = useState(false);
  /** Every spoken answer goes through here so "Repeat last answer" can replay it. */
  const say = (msg: string) => { setLastSpoken(msg); return speaker.speak(msg); };
  const showPicked = (r: RestaurantWithStats) => {
    setConfirm(null); setPicked(r);
    const km = location ? distanceKm(location, r) : null;
    const msg = `${extras(getLang()).hereResults} ` + t("foundBusiness", { name: r.name, cuisine: r.cuisine, address: r.address }) + ` ${ratingText(r.avgRating, r.reviewCount)}.` + (km != null ? ` ${t("kmAway", { km: km.toFixed(1) })}.` : "") + ` ${t("openCard")}`;
    setAnnounce(msg); void say(msg);
  };
  const declineConfirm = () => { setConfirm(null); const m = extras(getLang()).tryAgain; setAnnounce(m); void say(m); };
  /** Reads a My Places list aloud and moves to it, so a saved place can be opened without searching again. */
  const readPlaces = (which: "fav" | "want" | "recent" | "all", rows: RestaurantWithStats[]) => {
    const c = placesCopy(getLang());
    const title = { fav: c.favTitle, want: c.wantTitle, recent: c.recentTitle, all: c.title }[which];
    setSummary(`${extras(getLang()).summary}: ${title}`);
    const m = describePlaces(which, rows, getLang());
    setAnnounce(m); void say(m);
    setPicked(null);
    const id = { fav: "fav-title", want: "want-title", recent: "recent-title", all: "my-places-title" }[which];
    requestAnimationFrame(() => { const el = document.getElementById(id); el?.scrollIntoView({ block: "start" }); el?.focus({ preventScroll: true }); });
  };
  const toggleFav = (r: RestaurantWithStats) => {
    const on = toggleFavourite(r.id);
    const m = fill(on ? x.savedFav : x.removedFav, { name: r.name });
    setAnnounce(m); void say(m);
  };

  const welcome = useWelcome(speaker);
  useEffect(() => { setLocation(readCurrentLocation()); }, []);
  useEffect(() => {
    // A reloaded tab can restore focus/scroll to the search form far below the welcome.
    const frame = requestAnimationFrame(() => {
      document.getElementById("hero-title")?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const [category, setCategory] = useState<CategoryId>("all");
  const [stateSel, setStateSel] = useState<StateCode | "">("");
  const [citySel, setCitySel] = useState("");
  const [countrySel, setCountrySel] = useState("AU");
  const [suburbSel, setSuburbSel] = useState("");
  /** Typed/spoken words plus the chosen buttons and menus form one filter. */
  const buildFilter = (text: string): Filter => {
    const p = parseAustralianQuery(localizeSearch(text, lang));
    return {
      ...p,
      category: p.category !== "all" ? p.category : category,
      country: p.city || p.state ? "AU" : countrySel,
      city: p.city ?? (p.state ? undefined : citySel || undefined),
      suburb: p.city || p.state ? undefined : suburbSel || undefined,
      state: p.state ?? (stateSel || undefined),
    };
  };
  const rank = (f: Filter, loc: CurrentLocation | null, rows: RestaurantWithStats[] = restaurants) => rankPlaces(rows, f, loc);
  const filter = buildFilter(query);
  const results = useMemo(() => rank(filter, location),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [restaurants, JSON.stringify(filter), location]);
  /** Shared by the touch menus and voice so both confirm the location the same way. */
  const setPlace = (state: StateCode | "", city: string, suburb = "", country = "AU") => {
    welcome.skip(); setPicked(null); setShown(null);
    setStateSel(state); setCitySel(city); setSuburbSel(suburb); setCountrySel(country); setShowResults(true);
    const f = { ...buildFilter(query), country, city: city || undefined, suburb: suburb || undefined, state: state || undefined };
    const hc = homeCopy(getLang());
    const where = [suburb, city || STATES.find((x) => x.code === state)?.name, city || state ? "" : countryByCode(country)?.name].filter(Boolean).join(", ") || hc.everywhere;
    const msg = `${fillCopy(hc.locSet, { where })} ${summarize(rank(f, location), describeFilterIn(f, getLang()))}`;
    setAnnounce(msg);
    void say(msg);
  };
  const locate = async (readAloud = true) => {
    welcome.skip();
    speaker.stop();
    setLocating(true);
    try {
      const loc = await requestCurrentLocation();
      setLocation(loc);
      if (readAloud) { const m = homeCopy(getLang()).locReady; setAnnounce(m); void say(m); }
      return loc;
    } catch {
      if (readAloud) { const m = homeCopy(getLang()).locFail; setAnnounce(m); await say(m); }
      return null;
    } finally { setLocating(false); }
  };

  const summarize = (list: { r: RestaurantWithStats; km: number | null }[], spokenQuery: string) => {
    if (!list.length) return t("noResults", { q: spokenQuery });
    const top = list.slice(0, 3).map(({ r, km }, i) => {
      const dist = km != null ? `, ${t("kmAway", { km: km.toFixed(1) })}` : "";
      return `${i + 1}. ${r.name}, ${r.cuisine}${dist}. ${ratingText(r.avgRating, r.reviewCount)}.`;
    });
    return `${list.length === 1 ? t("foundOne") : t("foundN", { n: list.length })} ${top.join(" ")} ${t("openToHear")}`;
  };

  /** What was asked for, in the listener's language; a plain food or name search is named in their own words. */
  const naming = (f: Filter, said: string) => (f.category === "all" && f.terms.length && !f.city && !f.state && !f.suburb ? said : describeFilterIn(f, getLang()));

  const area = (): PressArea => ({ country: countrySel, city: citySel || undefined, suburb: suburbSel || undefined, state: stateSel || undefined });

  /** While waiting on something slow, says so instead of leaving the user in silence. */
  const slowly = async <T,>(work: Promise<T>): Promise<T> => {
    const timer = setTimeout(() => { const m = homeCopy(getLang()).stillWorking; setAnnounce(m); void speaker.speak(m); }, 4000);
    try { return await work; } finally { clearTimeout(timer); }
  };

  /** Speaks the prompt first, so the microphone never records EYVOYA's own voice, then listens. */
  const listen = async (prompt: string, auto = false) => {
    const id = ++run.current;
    welcome.skip(); speaker.stop();
    setAnnounce(prompt);
    prompting.current = true; setPromptingUi(true); skipPrompt.current = false;
    // Questions are kept for "Repeat last answer"; the example commands are not.
    const spoken = await (auto ? say(prompt) : speaker.speak(prompt));
    if (run.current !== id) return;
    prompting.current = false; setPromptingUi(false);
    // Interrupted by Stop or by another part of the page: stay quiet rather than record over it.
    if (!spoken && !skipPrompt.current) return;
    if (!(await recorder.start({ quiet: auto }))) {
      // A reopened microphone that cannot start leaves the question on screen for a press or the buttons.
      if (!auto) { setAnnounce(""); void say(homeCopy(getLang()).noMic); }
      return;
    }
    if (run.current !== id) { recorder.cancel(); return; }
    setAnnounce(homeCopy(getLang()).stListening);
  };

  /** Asks a question or for a repeat and reopens the microphone once; after that it waits for a press, so it can never loop. */
  const reopen = async (msg: string, after = homeCopy(getLang()).pressAgain) => {
    if (retries.current < 1) { retries.current++; await listen(msg, true); return; }
    retries.current = 0;
    const m = `${msg} ${after}`.trim();
    setAnnounce(m); void say(m);
  };

  const cancel = () => {
    run.current++; retries.current = 0;
    prompting.current = false; setPromptingUi(false); setBusy(false);
    recorder.cancel(); speaker.stop();
    setConfirm(null); setSimilar(null);
    setAnnounce(homeCopy(getLang()).cancelled);
  };

  const showSimilar = () => {
    if (!similar) return;
    const hc = homeCopy(getLang());
    retries.current = 0;
    setShown(similar.list); setShowResults(true); setSimilar(null);
    const msg = `${similar.alike ? hc.similarHere : hc.otherListed} ${summarize(similar.list, "")}`;
    setAnnounce(msg); void say(msg);
  };
  const declineSimilar = () => { setSimilar(null); const m = homeCopy(getLang()).okNoSimilar; setAnnounce(m); void say(m); };

  /** Real database search only, never invented places; when nothing matches it says so and asks what to do next. */
  const runSearch = async (text: string, rows: RestaurantWithStats[], live: () => boolean = () => true) => {
    setPicked(null); setShown(null); setShowResults(true);
    const hc = homeCopy(getLang());
    const first = pressSearch(text, rows, getLang(), area(), location);
    // Spoken category/city/state replace the current selections so later searches stay in the same place.
    const spoken = first.spoken;
    setCategory(spoken.category);
    if (spoken.city || spoken.state) { setStateSel(spoken.state ?? ""); setCitySel(spoken.city ?? ""); setSuburbSel(spoken.suburb ?? ""); setCountrySel("AU"); }
    setQuery(spoken.terms.join(" "));
    const loc = spoken.wantsNearby ? (location ?? (await locate(false))) : location;
    if (!live()) return;
    const found = loc === location ? first : pressSearch(text, rows, getLang(), area(), loc);
    const far = spoken.wantsNearby && !loc ? `${hc.noDistance} ` : "";
    if (found.kind === "results") {
      retries.current = 0;
      setShown(found.list);
      const msg = `${extras(getLang()).hereResults} ${far}${naming(found.filter, text)}. ${summarize(found.list, text)}`;
      setAnnounce(msg); void say(msg);
      return;
    }
    if (found.kind === "elsewhere") {
      retries.current = 0;
      setShown(found.list);
      const f = found.filter;
      const place = [f.suburb, f.city ?? STATES.find((x) => x.code === f.state)?.name].filter(Boolean).join(", ") || countryByCode(f.country ?? "")?.name || hc.everywhere;
      const msg = `${fillCopy(hc.elsewhere, { place })} ${summarize(found.list, text)}`;
      setAnnounce(msg); void say(msg);
      return;
    }
    setShowResults(false);
    // Close but inexact business name: ask before showing it.
    if (found.kind === "confirm") { setConfirm(found.restaurant); await reopen(fill(extras(getLang()).isCorrect, { name: found.restaurant.name }), ""); return; }
    if (!found.similar.length) { const m = t("noResults", { q: text }); setAnnounce(m); void say(m); return; }
    // Not in the list: say so plainly and offer real listed places instead.
    setSimilar({ list: found.similar, alike: found.alike });
    await reopen(found.brand ? fillCopy(hc.brandMissing, { name: found.brand }) : hc.notFoundAsk, "");
  };

  /** Everything Press to Speak does with what was heard. `id` is the run it belongs to. */
  const handle = async (text: string | null, id: number) => {
    const live = () => run.current === id;
    const hc = homeCopy(getLang());
    setPicked(null);
    if (!text) {
      // A real fault (blocked microphone, no connection) is explained once; plain silence asks for a repeat.
      const fault = recorder.failure.current;
      if (fault) { setAnnounce(fault); void say(fault); return; }
      await reopen(hc.noHeard);
      return;
    }
    setHeard(text);
    if (confirm) {
      if (isYes(text)) { retries.current = 0; showPicked(confirm); return; }
      if (isNo(text)) { declineConfirm(); return; }
    }
    if (similar) {
      if (isYes(text)) { showSimilar(); return; }
      if (isNo(text)) { declineSimilar(); return; }
    }
    setConfirm(null); setSimilar(null);
    // Commands are understood in every language: the words are first turned into the English ones.
    const en = localizeSearch(text);
    const fav = favAction(text) ?? favAction(en);
    if (fav) {
      retries.current = 0;
      const rows = await slowly(queryClient.ensureQueryData(restaurantsQuery));
      if (!live()) return;
      if (fav === "list") { readPlaces("fav", rows); return; }
      const named = resolveRestaurantVoiceCommand(text, rows);
      const target = named?.kind === "detail" ? named.restaurant : lastPicked.current;
      if (!target) { const m = extras(getLang()).whichFav; setAnnounce(m); void say(m); return; }
      const isFav = favIds.includes(target.id);
      if ((fav === "add") !== isFav) toggleFav(target);
      else { const m = fill(fav === "add" ? extras(getLang()).savedFav : extras(getLang()).removedFav, { name: target.name }); setAnnounce(m); void say(m); }
      setPicked(target); return;
    }
    const place = placesAction(text) ?? placesAction(en);
    if (place) {
      retries.current = 0;
      const rows = await slowly(queryClient.ensureQueryData(restaurantsQuery));
      if (!live()) return;
      if (place.action === "list") { readPlaces(place.list, rows); return; }
      const c = placesCopy(getLang());
      const named = resolveRestaurantVoiceCommand(text, rows);
      const target = named?.kind === "detail" ? named.restaurant : lastPicked.current;
      if (!target) { setAnnounce(c.whichWant); void say(c.whichWant); return; }
      if ((place.action === "add") !== placeIds("want_to_go").includes(target.id)) toggleWant(target.id);
      const m = fill(place.action === "add" ? c.wantAdded : c.wantRemoved, { name: target.name });
      setAnnounce(m); void say(m);
      setPicked(target); return;
    }
    if (handleLanguageRequest(text, say, setAnnounce)) { retries.current = 0; return; }
    if (handleTeamQuestion(text, say, setAnnounce)) { retries.current = 0; return; }
    const restaurants = await slowly(queryClient.ensureQueryData(restaurantsQuery));
    if (!live()) return;
    const command = resolveRestaurantVoiceCommand(text, restaurants);
    const locCmd = parseLocationCommand(text) ?? parseLocationCommand(en);
    const navCmd = parseNavCommand(text);
    const qa = answerQuestion(en, restaurants);
    // Words that ask for nothing ("um", a cough written down): ask again rather than search for them.
    if (!command && !locCmd && !navCmd && !qa && nothingToSearch(text, getLang())) { await reopen(hc.unclear); return; }
    retries.current = 0;
    // Name the business we recognised, or repeat what was heard, so the user knows what is being searched.
    const sum = command?.kind === "detail" ? command.restaurant.name : naming(parseAustralianQuery(en), text);
    setSummary(`${extras(getLang()).summary}: ${sum}`);
    const searching = t("searchingFor", { q: sum });
    setAnnounce(searching); await say(searching);
    if (!live()) return;
    if (locCmd) {
      if (locCmd.kind === "gps") { await locate(); setShowResults(true); return; }
      if (locCmd.kind === "otherCountry") {
        const msg = fillCopy(hc.otherCountry, { country: locCmd.country });
        setAnnounce(msg); void say(msg); return;
      }
      if (locCmd.kind === "all") setPlace("", "");
      else setPlace(locCmd.state ?? "", locCmd.city ?? "", locCmd.suburb ?? "", locCmd.country ?? "AU");
      return;
    }
    setQuery(text);
    setAnnounce(t("youSaid", { text }));
    if (command?.kind === "detail" && (!command.nav || command.nav === "ask")) {
      // Named business: show its card here and read a short summary; never guess.
      showPicked(command.restaurant);
      return;
    }
    if (command?.kind === "detail") {
      await navigate({ to: "/restaurants/$id", params: { id: command.restaurant.id }, search: { nav: command.nav, heard: text, voice: true } });
      return;
    }
    if (command?.kind === "search" && command.query === "") {
      await navigate({ to: "/restaurants", search: { q: "", heard: text } });
      return;
    }
    if (navCmd) {
      const destinationTerms = parseVoiceQuery(en).terms;
      const found = destinationTerms.length ? restaurants.filter((r) => matchesTerms(r, destinationTerms)) : [];
      const destination = found.length === 1 ? found[0] : undefined;
      if (destination) {
        void navigate({ to: "/restaurants/$id", params: { id: destination.id }, search: { nav: navCmd.mode ?? "ask" } });
      } else {
        const names = (found.length ? found : restaurants).slice(0, 5).map((r) => r.name).join(", ");
        void say(t("whichRestaurant", { names }));
      }
      return;
    }
    if (qa) {
      setShown(null); setShowResults(true);
      setQuery(qa.query);
      setAnnounce(qa.speech);
      void say(qa.speech);
      return;
    }
    await runSearch(text, restaurants, live);
  };

  /** Ends listening, by a press or because the speaker finished, and answers what was heard. */
  const finishListening = async () => {
    if (recorder.status !== "recording") return;
    const id = run.current;
    setBusy(true);
    try {
      const text = await slowly(recorder.finish());
      if (run.current === id) await handle(text, id);
    } finally {
      setBusy(false);
    }
  };
  autoEnd.current = () => void finishListening();

  const onVoice = () => {
    if (recorder.status === "recording") { void finishListening(); return; }
    // A press while the examples are being spoken skips them and listens straight away.
    if (prompting.current) { skipPrompt.current = true; speaker.stop(); return; }
    retries.current = 0;
    void listen(examplesOn ? extras(getLang()).pressHint : `${t("imListening")} ${extras(getLang()).speakNow}`);
  };
  const newSearch = () => {
    retries.current = 0;
    setShown(null); setShowResults(false); setPicked(null); setHeard(""); setSummary(""); setConfirm(null); setSimilar(null);
    void listen(`${t("imListening")} ${extras(getLang()).speakNow}`);
  };

  const phase = recorder.status === "recording" ? "listening"
    : busy || recorder.status === "transcribing" ? "processing"
    : speaker.speaking || promptingUi ? "speaking" : "ready";
  const voiceLabel = phase === "listening" ? h.btnStop : phase === "processing" ? h.btnWait : h.btnSpeak;
  const phaseLabel = { listening: h.stListening, processing: h.stProcessing, speaking: h.stSpeaking, ready: h.stReady }[phase];

  return (
    <div className="space-y-8">
      <section aria-labelledby="hero-title" className="relative isolate overflow-hidden rounded-3xl border-2 border-primary bg-accent shadow-md">
        {/* Decorative Perth coastline; every fact is also in the text panel. */}
        <img src={perthCoast.url} alt="" fetchPriority="high" width={1792} height={1008} className="block aspect-[16/10] w-full object-cover object-[72%_center] sm:aspect-[16/8] lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto lg:size-full lg:object-[70%_center]" />
        <div className="relative -mt-8 px-3 pb-12 sm:px-6 lg:mt-0 lg:py-12 lg:pb-16">
          <div className="space-y-4 rounded-2xl bg-card/95 p-5 text-center shadow-lg md:p-7 md:text-start lg:max-w-xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1 font-bold text-secondary-foreground">
              <MapPin aria-hidden="true" className="size-5" /> {hero.place}
            </p>
            <h1 id="hero-title" tabIndex={-1} className="space-y-3 outline-none">
              <img src={logo.url} alt="EYVOYA" width={1000} height={336} className="mx-auto h-auto w-full max-w-[14rem] md:mx-0" />
              <span className="block text-3xl font-bold leading-tight text-foreground sm:text-4xl">{hero.headline}</span>
            </h1>
            <p className="text-xl font-bold text-foreground">{hero.tagline}</p>
            <p className="text-lg font-semibold text-foreground">
              {tr("slogan")}
            </p>
            <p className="text-lg text-foreground">
              {x.intro}
            </p>
            <div className="flex flex-wrap justify-center gap-3 md:justify-start">
              <Button asChild size="lg" className="text-lg">
                <Link to="/restaurants">Browse Restaurants</Link>
              </Button>
              <Button asChild size="lg" className="bg-recent text-lg text-primary-foreground hover:bg-recent/90">
                <Link to="/add-restaurant">Add Your Restaurant</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-2 border-try text-lg text-try hover:bg-try-soft hover:text-try">
                <Link to="/guide"><HelpCircle aria-hidden="true" /> How It Works</Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="text-lg underline underline-offset-4">
                <Link to="/admin-login">Admin Login</Link>
              </Button>
            </div>
          </div>
        </div>
        <Wave className="absolute inset-x-0 bottom-0 h-10 rotate-180 text-background" />
      </section>

      <EatToday location={location} say={say} speaker={speaker} onStart={() => { welcome.skip(); speaker.stop(); setConfirm(null); }} onBusy={setEatBusy} disabled={recorder.status !== "idle"} />

      <section aria-labelledby="press-title" className="space-y-3 rounded-2xl border-2 border-talk bg-talk-soft p-4 text-center sm:p-6">
        <h2 id="press-title" className="text-2xl font-bold text-talk">{h.pressTitle}</h2>
        <div className="flex flex-col items-center gap-3">
          <Button
            variant="talk"
            size="xl"
            className="min-h-44 w-full max-w-sm flex-col md:min-h-52 md:max-w-lg md:text-2xl whitespace-normal text-xl [&_svg]:size-12"
            aria-pressed={phase === "listening"}
            aria-describedby="press-desc"
            data-testid="press-to-speak"
            data-active={phase === "listening"}
            data-phase={phase}
            disabled={recorder.status === "transcribing" || eatBusy}
            onClick={onVoice}
          >
            {phase === "processing" ? (
              <Loader2 aria-hidden="true" className="animate-spin" />
            ) : phase === "listening" ? (
              <Square aria-hidden="true" />
            ) : (
              <Mic aria-hidden="true" />
            )}
            <span className="whitespace-normal text-center leading-tight">{voiceLabel}</span>
          </Button>
          <p data-testid="press-phase" data-phase={phase} className="flex min-h-11 items-center gap-2 rounded-full border-2 border-talk bg-card px-5 py-1 text-lg font-bold text-talk data-[phase=listening]:border-destructive data-[phase=listening]:text-destructive">
            {phase === "listening" ? <Mic aria-hidden="true" className="size-5" /> : phase === "processing" ? <Loader2 aria-hidden="true" className="size-5 animate-spin" /> : phase === "speaking" ? <Volume2 aria-hidden="true" className="size-5" /> : null}
            {phaseLabel}
          </p>
          {(phase === "listening" || phase === "processing" || promptingUi) && (
            <Button size="lg" variant="outline" className="min-h-12 border-2 border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={cancel}>
              <X aria-hidden="true" /> {h.cancel}
            </Button>
          )}
          <p id="press-desc" className="max-w-sm md:max-w-lg text-center text-lg font-semibold">{VOICE_INTRO[lang].pressDesc}</p>
          <section aria-labelledby="try-title" className="w-full space-y-3 rounded-2xl border-2 border-try bg-try-soft p-4 text-center sm:p-6">
            <h2 id="try-title" className="text-2xl font-bold text-try">{x.suggestions}</h2>
            <ul className="flex flex-wrap justify-center gap-2">
              {x.examples.map((e) => <li key={e} className="rounded-full border-2 border-try bg-card px-4 py-2 text-lg font-semibold">“{e}”</li>)}
            </ul>
          </section>
          <div role="group" aria-label={x.language} className="flex flex-wrap justify-center gap-2">
            {LANGS.map(({ code, native }) => (
              <Button key={code} size="lg" lang={code} variant={lang === code ? "default" : "outline"} aria-pressed={lang === code} className="min-h-12 border-2 border-primary" onClick={() => { setLang(code); const m = t("switched", {}, code); setAnnounce(m); void say(m); }}>
                {native}
              </Button>
            ))}
          </div>
          <label className="flex min-h-11 items-center gap-3 text-lg">
            <input type="checkbox" className="size-6 accent-primary" checked={examplesOn} onChange={(e) => { setExamplesOn(e.target.checked); try { localStorage.setItem("eyesway-mic-examples", e.target.checked ? "on" : "off"); } catch { /* ignore */ } }} />
            {x.examplesToggle}
          </label>
          {summary && <p className="max-w-xl break-words text-lg font-semibold">{summary}</p>}
          {confirm && (
            <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label={fill(x.isCorrect, { name: confirm.name })}>
              <p className="w-full text-lg font-semibold">{fill(x.isCorrect, { name: confirm.name }).split("?").slice(0, 2).join("?")}?</p>
              <Button size="lg" className="min-h-12" onClick={() => { recorder.cancel(); showPicked(confirm); }}>{x.yes}</Button>
              <Button size="lg" variant="outline" className="min-h-12 border-2" onClick={() => { recorder.cancel(); declineConfirm(); }}>{x.no}</Button>
            </div>
          )}
          {similar && (
            <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label={h.notFoundAsk}>
              <Button size="lg" className="min-h-12" onClick={() => { recorder.cancel(); showSimilar(); }}>{x.yes}</Button>
              <Button size="lg" variant="outline" className="min-h-12 border-2" onClick={() => { recorder.cancel(); declineSimilar(); }}>{x.no}</Button>
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="lg" variant="outline" className="min-h-12 border-2" disabled={!lastSpoken || phase === "listening"} onClick={() => { speaker.stop(); void speaker.speak(lastSpoken); }}>
              <Repeat aria-hidden="true" /> {x.repeat}
            </Button>
            {(heard || showResults || picked) && (
              <Button size="lg" variant="outline" className="min-h-12 border-2 border-talk text-talk hover:bg-talk-soft hover:text-talk" disabled={eatBusy} onClick={newSearch}>
                <RotateCcw aria-hidden="true" /> {h.newSearch}
              </Button>
            )}
          </div>
          {speaker.speaking && (
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="outline" size="lg" className="min-h-12 border-2" onClick={speaker.paused ? speaker.resume : speaker.pause}>
                {speaker.paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />} {speaker.paused ? tr("resumeReading") : tr("pauseReading")}
              </Button>
              <Button variant="outline" size="lg" className="min-h-12 border-2" onClick={speaker.stop}>
                <VolumeX aria-hidden="true" /> {h.stopSpeaking}
              </Button>
            </div>
          )}
        </div>
        {heard && <p className="break-words">{tr("youSaid", { text: heard })}</p>}
        <p role="status" data-testid="press-status" aria-live={speaker.speaking ? "off" : "polite"} className="min-h-7 font-semibold">
          {announce || recorder.error || speaker.error}
        </p>
      </section>

      {picked && (
        <section aria-labelledby="picked-title" className="space-y-3">
          <h2 id="picked-title" className="text-xl font-bold">{tr("voiceMatch")}</h2>
          <RestaurantResults results={[{ r: picked, km: location ? distanceKm(location, picked) : null }]} isLoading={false} speak={speaker.speak} />
        </section>
      )}
      {showResults && !picked && <RestaurantResults results={shown ?? results} isLoading={isLoading && !shown} speak={speaker.speak} />}

      <MyPlaces restaurants={restaurants} tell={(m) => { setAnnounce(m); void say(m); }} />

      <MyLocation location={location} locate={() => locate(false)} say={say} speaker={speaker} onStart={() => { welcome.skip(); speaker.stop(); setConfirm(null); }} disabled={locating || recorder.status !== "idle" || eatBusy} />

      <WelcomeControls w={welcome} speaker={speaker} />

      <div className="rounded-2xl border-2 border-convo bg-convo-soft p-4 sm:p-6">
        <VoiceAssistant onStart={() => { welcome.skip(); speaker.stop(); }} />
      </div>

      <ReviewStatusCheck />
      <TeamSection />
    </div>
  );
}

const WELCOME_KEY = "eyesway-voice-welcome";
const PLAYED_KEY = "eyesway-welcome-played";

/** Checks whether the browser lets audio start without a tap. */
async function canAutoplay(): Promise<boolean> {
  try {
    const ctx = new AudioContext();
    if (ctx.state === "running") { await ctx.close(); return true; }
    const ok = await Promise.race([ctx.resume().then(() => ctx.state === "running"), new Promise<boolean>((r) => setTimeout(() => r(false), 400))]);
    void ctx.close();
    return ok;
  } catch {
    return false;
  }
}

function useWelcome(speaker: ReturnType<typeof useSpeaker>) {
  const [enabled, setEnabled] = useState(true);
  const [needsTap, setNeedsTap] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [intro, setIntro] = useState(false);
  const cancelled = useRef(false);
  const chosen = useLangChosen();

  const play = async (withWelcome = true) => {
    cancelled.current = false;
    setNeedsTap(false);
    setPlaying(true);
    if (withWelcome) await speaker.speak(t("welcome"));
    if (!cancelled.current) await speaker.speak(t("instructions"));
    if (withWelcome && !cancelled.current && !localStorage.getItem(INTRO_KEY)) await runIntro();
    setPlaying(false);
  };
  const runIntro = async () => {
    cancelled.current = false;
    setPlaying(true);
    setIntro(true);
    for (const part of VOICE_INTRO[getLang()].parts) {
      if (cancelled.current) break;
      await speaker.speak(part);
    }
    // Once heard (or skipped), returning users are not interrupted again.
    localStorage.setItem(INTRO_KEY, "1");
    setIntro(false);
  };
  const playIntro = async () => {
    await runIntro();
    setPlaying(false);
  };
  const skip = () => {
    if (!playing) return;
    cancelled.current = true;
    if (intro) localStorage.setItem(INTRO_KEY, "1");
    setIntro(false);
    speaker.stop();
    setPlaying(false);
  };
  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    localStorage.setItem(WELCOME_KEY, next ? "on" : "off");
  };

  useEffect(() => {
    const on = localStorage.getItem(WELCOME_KEY) !== "off";
    setEnabled(on);
    // Wait until a language is chosen; on first visit the language tap also unlocks audio.
    if (!chosen) return;
    const justChose = !!(window as { __eyvoyaJustChose?: boolean }).__eyvoyaJustChose;
    // Play once per visit (each time the app is opened), not on every return to home.
    if (!on || sessionStorage.getItem(PLAYED_KEY)) return;
    sessionStorage.setItem(PLAYED_KEY, "1");
    void canAutoplay().then((ok) => {
      // Leave time for the language confirmation to finish before the welcome starts.
      if (ok) setTimeout(() => void play(), justChose ? 3500 : 0);
      else setNeedsTap(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosen]);

  return { enabled, needsTap, playing, intro, play, playIntro, skip, toggle };
}

function WelcomeControls({ w, speaker }: { w: ReturnType<typeof useWelcome>; speaker: ReturnType<typeof useSpeaker> }) {
  const tr = useT();
  const lang = useLang();
  const ic = VOICE_INTRO[lang];
  return (
    <section aria-labelledby="welcome-title" className="space-y-3 rounded-2xl border-2 border-welcome bg-welcome-soft p-4 text-center sm:p-6">
      <h2 id="welcome-title" className="text-2xl font-bold text-welcome">Welcome</h2>
      <div className="mx-auto max-w-xl space-y-3">
      {w.needsTap && (
        <Button size="xl" className="h-auto min-h-14 w-full whitespace-normal py-3 text-xl" onClick={() => void w.play()}>
          <Play aria-hidden="true" /> Tap to hear the welcome message
        </Button>
      )}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {w.playing ? (
          <Button size="lg" className="min-h-12 bg-welcome text-primary-foreground hover:bg-welcome/90" onClick={w.skip}>
            <SkipForward aria-hidden="true" /> {tr("skipWelcome")}
          </Button>
        ) : (
          <Button size="lg" className="min-h-12 bg-welcome text-primary-foreground hover:bg-welcome/90" onClick={() => void w.play()}>
            <Volume2 aria-hidden="true" /> {tr("replayWelcome")}
          </Button>
        )}
        <Button size="lg" className="min-h-12 bg-recent text-primary-foreground hover:bg-recent/90" onClick={() => void w.play(false)}>
          <HelpCircle aria-hidden="true" /> {tr("repeatInstructions")}
        </Button>
        <Button
          variant="outline"
          size="lg"
          role="switch"
          aria-checked={w.enabled}
          className="min-h-12 border-2 border-loc text-loc hover:bg-loc-soft hover:text-loc aria-checked:bg-loc aria-checked:text-primary-foreground sm:col-span-2"
          onClick={w.toggle}
        >
          {tr("voiceWelcome")}: {w.enabled ? tr("on") : tr("off")}
        </Button>
      </div>
      <div role="group" aria-label={ic.title} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {w.intro ? (
          <>
            <Button variant="outline" size="lg" className="min-h-12 border-2" onClick={speaker.paused ? speaker.resume : speaker.pause}>
              {speaker.paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />} {speaker.paused ? tr("resumeReading") : tr("pauseReading")}
            </Button>
            <Button variant="outline" size="lg" className="min-h-12 border-2" onClick={w.skip}>
              <SkipForward aria-hidden="true" /> {ic.skip}
            </Button>
          </>
        ) : (
          <Button variant="outline" size="lg" className="h-auto min-h-12 whitespace-normal border-2 sm:col-span-2" disabled={w.playing} onClick={() => void w.playIntro()}>
            <Volume2 aria-hidden="true" /> {ic.replay}
          </Button>
        )}
      </div>
      </div>
    </section>
  );
}
