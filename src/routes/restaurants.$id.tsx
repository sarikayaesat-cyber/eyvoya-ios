import { makeStatusCode } from "@/lib/review-code";
import { VOICE_REVIEW_CONFIRMATION, reviewKind } from "@/lib/approval";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { isCancelCommand, mapsUrl, parseNavCommand, type TravelMode } from "@/lib/navigation";
import { getLang, langTag, t, useT } from "@/lib/i18n";
import { handleLanguageRequest } from "@/lib/language-switch";
import { handleTeamQuestion } from "@/lib/team";
import { toast } from "sonner";
import { ArrowLeft, Car, Footprints, Mic, Navigation, Phone, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Stars } from "@/components/Stars";
import { PlaceButtons } from "@/components/PlaceButtons";
import { HiddenReviewsNotice, ReviewActions } from "@/components/ReviewActions";
import { recordVisit } from "@/lib/my-places";
import { useAuth } from "@/lib/auth";
import { useRecorder, useSpeaker } from "@/lib/use-voice";
import { useRestaurantVoiceCommand } from "@/lib/use-restaurant-voice-command";
import { cues } from "@/lib/sounds";
import { readCurrentLocation, type CurrentLocation } from "@/lib/current-location";
import { priceLabel, ratingText, restaurantSpeech, restaurantsQuery, reviewsSpeech } from "@/lib/restaurants";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/restaurants/$id")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Restaurant details — EYVOYA" },
      { name: "description", content: "Listen to restaurant details, accessibility notes, ratings and customer reviews." },
      { property: "og:title", content: "Restaurant details — EYVOYA" },
      { property: "og:description", content: "Listen to restaurant details, ratings and customer reviews." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { nav?: "walking" | "driving" | "ask" | undefined; heard?: string | undefined; voice?: boolean | undefined } => ({
    nav: s["nav"] === "walking" || s["nav"] === "driving" || s["nav"] === "ask" ? s["nav"] : undefined,
    heard: typeof s["heard"] === "string" ? s["heard"] : undefined,
    voice: s["voice"] === true || s["voice"] === "true" ? true : undefined,
  }),
  component: RestaurantPage,
});

function RestaurantPage() {
  const { id } = Route.useParams();
  const { data, isLoading } = useQuery(restaurantsQuery);
  const r = data?.find((x) => x.id === id);
  const speaker = useSpeaker();
  const tr = useT();
  const voiceSearch = Route.useSearch();
  const navSearch = voiceSearch.nav;
  useEffect(() => {
    if (r && voiceSearch.voice && !navSearch) void speaker.speak(restaurantSpeech(r, true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r?.id, voiceSearch.heard, voiceSearch.voice, navSearch]);

  // Remembered for "Recently Visited" on the home page.
  useEffect(() => { if (r) recordVisit(r.id); }, [r?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) return <p role="status">Loading restaurant…</p>;
  if (!r)
    return (
      <div>
        <h1 className="text-2xl font-bold">Restaurant not found</h1>
        <Link to="/" className="underline">Back to search</Link>
      </div>
    );

  return (
    <article className="space-y-8">
      <Link to="/" className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4">
        <ArrowLeft aria-hidden="true" className="size-5" /> Back to search
      </Link>
      <header className="space-y-2">
        {voiceSearch.heard && <p className="break-words">{tr("youSaid", { text: voiceSearch.heard })}</p>}
        <h1 className="text-3xl font-bold sm:text-4xl">{r.name}</h1>
        <p className="text-lg text-muted-foreground">
          {r.cuisine} · {priceLabel(r.price_level)} · {r.city}
        </p>
        <div className="flex items-center gap-3">
          <Stars value={r.avgRating} label={ratingText(r.avgRating, r.reviewCount)} />
          <span aria-hidden="true" className="font-semibold">{r.avgRating?.toFixed(1) ?? "–"} from {r.reviewCount} reviews</span>
        </div>
        <PlaceButtons id={r.id} name={r.name} speak={speaker.speak} />
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button size="xl" onClick={() => speaker.speak(restaurantSpeech(r, true))} disabled={speaker.speaking}>
          <Volume2 aria-hidden="true" /> {tr("listenAll")}
        </Button>
        {speaker.speaking && (
          <Button size="xl" variant="outline" onClick={speaker.stop}>
            <Square aria-hidden="true" /> Stop
          </Button>
        )}
      </div>
      <p role="status" aria-live="polite" className="font-semibold">{speaker.error ?? (speaker.speaking ? "Reading aloud…" : "")}</p>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
      <Directions name={r.name} address={[r.address, r.city, "WA, Australia"].filter(Boolean).join(", ")} speak={speaker.speak} initial={navSearch} />


      <section aria-labelledby="info" className="space-y-3 rounded-xl border-2 p-5">
        <h2 id="info" className="text-xl font-bold">About</h2>
        <p>{r.description}</p>
        <dl className="grid gap-2 sm:grid-cols-[10rem_1fr]">
          <dt className="font-bold">Address</dt><dd>{r.address}</dd>
          <dt className="font-bold">Food</dt><dd>{r.food_categories || "Not listed"}</dd>
          <dt className="font-bold">Drinks</dt><dd>{r.drinks || "Not listed"}</dd>
          <dt className="font-bold">Desserts</dt><dd>{r.desserts || "Not listed"}</dd>
          <dt className="font-bold">Opening hours</dt><dd>{r.hours || "Not listed"}</dd>
          <dt className="self-center font-bold">Phone</dt>
          <dd>{r.phone ? <a href={`tel:${r.phone.replace(/\s/g, "")}`} className="inline-flex min-h-11 items-center gap-1 underline"><Phone aria-hidden="true" className="size-4" />{r.phone}</a> : "Not listed"}</dd>
          <dt className="font-bold">Accessibility</dt><dd>{r.accessibility_notes || "No notes yet"}</dd>
        </dl>
      </section>
      </div>

      <section aria-labelledby="reviews" className="space-y-4">
        <h2 id="reviews" className="text-xl font-bold">Customer reviews</h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {r.reviews.length > 0 && (
            <Button size="xl" className="w-full sm:w-auto" onClick={() => speaker.speak(reviewsSpeech(r.reviews))}>
              <Volume2 aria-hidden="true" /> {tr("listenReviews")}
            </Button>
          )}
          <Button
            size="xl"
            className="w-full border-4 border-success-foreground/40 bg-success text-success-foreground hover:bg-success/90 sm:w-auto"
            onClick={() => {
              const b = document.getElementById("record-review-btn");
              b?.scrollIntoView({ behavior: "smooth", block: "center" });
              b?.click();
              b?.focus();
            }}
          >
            <Mic aria-hidden="true" /> {tr("recordReview")}
          </Button>
        </div>
        {r.reviewCount === 0 && <p>No reviews yet. Be the first!</p>}
        <HiddenReviewsNotice />
        <ul className="grid gap-3 md:grid-cols-2">
          {r.reviews.map((v) => (
            <li key={v.id} className="rounded-xl border-2 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold">{v.author_name}</span>
                <Stars value={v.rating} label={`${v.rating} out of 5 stars`} />
                <Button variant="outline" size="sm" className="ml-auto min-h-11" onClick={() => speaker.speak(`${t("gaveStars", { name: v.author_name, n: v.rating })} ${getLang() === "en" ? "" : `${t("originalReview")} `}${v.body}`)}>
                  <Volume2 aria-hidden="true" /> {tr("listen")}<span className="sr-only"> to review by {v.author_name}</span>
                </Button>
              </div>
              <p className="mt-2">{v.body}</p>
              <ReviewActions review={v} />
            </li>
          ))}
        </ul>
        <ReviewForm restaurantId={r.id} />
      </section>
    </article>
  );
}


function ReviewForm({ restaurantId }: { restaurantId: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const recorder = useRecorder();
  const speaker = useSpeaker();
  const tr = useT();
  const runRestaurantCommand = useRestaurantVoiceCommand();
  const [heard, setHeard] = useState("");
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [guestName, setGuestName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [code, setCode] = useState("");
  const [hasDictation, setHasDictation] = useState(false);
  const [confirmation, setConfirmation] = useState("");

  const dictate = async () => {
    if (recorder.status === "recording") {
      const text = await recorder.finish();
      if (text) setHeard(text);
      if (text && handleTeamQuestion(text, speaker.speak, (message) => toast.message(message))) return;
      if (text && handleLanguageRequest(text, speaker.speak, (message) => toast.message(message))) return;
      if (text && await runRestaurantCommand(text, true)) return;
      setSaved(false);
      if (text) { setHasDictation(true); setBody((b) => (b ? `${b} ${text}` : text)); }
    } else { speaker.stop(); if (!(await recorder.start())) document.getElementById("review-body")?.focus(); }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!body.trim()) { toast.error("Please record or type your review."); return; }
    setSaving(true);
    const name = (user ? ((user.user_metadata?.["display_name"] as string) || (user.user_metadata?.["full_name"] as string) || user.email?.split("@")[0]) : guestName.trim()) || "Guest";
    const status_code = makeStatusCode();
    const { error } = await supabase.from("reviews").insert({ restaurant_id: restaurantId, user_id: user?.id ?? null, author_name: name.slice(0, 60), rating, body: body.trim().slice(0, 2000), status_code, review_kind: reviewKind(hasDictation) });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    setBody("");
    recorder.clearAudio();
    setCode(status_code);
    setSaved(true);
    const message = VOICE_REVIEW_CONFIRMATION;
    setConfirmation(message);
    setHasDictation(false);
    toast.success("Review received — Pending Approval");
    await cues.success();
    void speaker.speak(message);
    queryClient.invalidateQueries({ queryKey: ["restaurants"] });
  };

  const recording = recorder.status === "recording";
  return (
    <form onSubmit={submit} className="space-y-5 rounded-xl border-2 border-primary p-5">
      <h3 className="text-xl font-bold">Leave a Voice Review</h3>
      <p>No account needed. Step 1: Press the microphone and speak. Press it again to stop. Your words will appear as text below.</p>
      {!user && (
        <div className="space-y-1">
          <label htmlFor="guest-name" className="font-semibold">Your name (optional)</label>
          <input id="guest-name" value={guestName} onChange={(e) => setGuestName(e.target.value)} maxLength={60} autoComplete="name" placeholder="Guest" className="min-h-12 w-full rounded-md border-2 border-input bg-card px-3 text-lg" />
        </div>
      )}
      <Button
        id="record-review-btn"
        type="button"
        size="xl"
        onClick={dictate}
        disabled={recorder.status === "transcribing"}
        aria-pressed={recording}
        aria-label={recording ? tr("stopRecording") : tr("recordReview")}
        className={`min-h-20 w-full border-4 text-xl ${recording ? "border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90" : "border-success-foreground/40 bg-success text-success-foreground hover:bg-success/90"}`}
      >
        {recording ? <Square aria-hidden="true" className="size-8" /> : <Mic aria-hidden="true" className="size-8" />}
        {recording ? tr("stopRecording") : recorder.status === "transcribing" ? "Writing your review…" : tr("recordReview")}
      </Button>
      <p role="status" aria-live={speaker.speaking ? "off" : "polite"} className="font-semibold">{recorder.error ?? (recording ? "Recording. Speak now, then press Stop Recording." : recorder.status === "transcribing" ? "Writing down what you said…" : saved ? `${confirmation} ${tr("reviewCode", { code })}` : body ? "Your review is ready to preview below." : "")}</p>
      {heard && <p className="break-words">{tr("youSaid", { text: heard })}</p>}
      {saved && <Button type="button" variant="outline" onClick={() => void speaker.speak(confirmation)}><Volume2 aria-hidden="true" /> Listen to confirmation</Button>}
      <div className="space-y-2">
        <label htmlFor="review-body" className="font-semibold">Step 2: Preview and edit your review</label>
        <Textarea id="review-body" value={body} onChange={(e) => setBody(e.target.value)} rows={5} className="border-2 text-lg" placeholder="Your spoken words appear here. You can also type." />
        {recorder.audioUrl && (
          <div className="space-y-1">
            <p className="font-semibold" id="my-recording">Listen to your recording</p>
            <audio controls src={recorder.audioUrl} aria-labelledby="my-recording" className="w-full" />
          </div>
        )}
        {body.trim() && (
          <Button type="button" variant="outline" onClick={() => speaker.speak(getLang() === "en" ? `Your review says: ${body}. Rating: ${rating} star${rating > 1 ? "s" : ""}.` : t("reviewSays", { body, n: rating }))}>
            <Volume2 aria-hidden="true" /> Listen to my review
          </Button>
        )}
      </div>
      <fieldset>
        <legend className="mb-2 font-semibold">Step 3: Your rating (1 to 5 stars)</legend>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-md border-2 px-3 text-xl font-bold has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring ${rating === n ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}>
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              {n} star{n > 1 ? "s" : ""}
            </label>
          ))}
        </div>
      </fieldset>
      <Button type="submit" size="xl" className="w-full" disabled={saving || recording}>{saving ? "Submitting…" : "Step 4: Submit Review"}</Button>
    </form>
  );
}

function Directions({ name, address, speak, initial }: { name: string; address: string; speak: (t: string) => Promise<void> | unknown; initial?: TravelMode | "ask" | undefined }) {
  const runRestaurantCommand = useRestaurantVoiceCommand();
  const [heard, setHeard] = useState("");
  const [origin, setOrigin] = useState<CurrentLocation | null>(null);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<TravelMode | null>(null);
  const [count, setCount] = useState(0);
  const [status, setStatus] = useState("");
  const recorder = useRecorder();
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const dest = `${name}, ${address}`;
  const tr = useT();
  const label = (m: TravelMode) => t(m);
  const hl = langTag();

  const cancel = (say = true) => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setPending(null);
    if (say) { const m = t("navCancelled"); setStatus(m); void speak(m); }
  };
  /** Announces destination and mode, then opens Google Maps unless cancelled or changed. */
  const prepare = (m: TravelMode) => {
    cancel(false);
    setOpen(true);
    setPending(m);
    setCount(8);
    const msg = t("navStart", { mode: label(m), dest: `${name}, ${address}` });
    setStatus(msg);
    void speak(msg);
    timer.current = setInterval(() => {
      setCount((c) => {
        if (c <= 1) {
          if (timer.current) clearInterval(timer.current);
          timer.current = null;
          // Same-tab navigation is not blocked like pop-ups and hands off to the Maps app on phones.
          window.location.href = mapsUrl(dest, m, langTag(), readCurrentLocation());
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    setOrigin(readCurrentLocation());
    if (initial === "walking" || initial === "driving") prepare(initial);
    else if (initial === "ask") { setOpen(true); void speak(t("navAsk", { name, addr: address })); }
    return () => { if (timer.current) clearInterval(timer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onVoice = async () => {
    if (recorder.status === "recording") {
      const text = await recorder.finish();
      if (!text) return;
      setHeard(text);
      if (handleLanguageRequest(text, speak, setStatus)) return;
      if (handleTeamQuestion(text, speak, setStatus)) return;
      if (isCancelCommand(text)) return cancel();
      if (await runRestaurantCommand(text)) { cancel(false); return; }
      const cmd = parseNavCommand(text);
      if (cmd?.mode) prepare(cmd.mode);
      else { setStatus(`${t("youSaid", { text })}. ${t("navNotUnderstood")}`); void speak(t("navNotUnderstood")); }
    } else {
      if (timer.current) { clearInterval(timer.current); timer.current = null; setStatus("Countdown paused. Listening."); }
      await recorder.start();
    }
  };

  const start = () => {
    setOpen(true);
    void speak(t("navChoose", { name, addr: address }));
  };
  return (
    <section aria-labelledby="directions" className="space-y-3 rounded-xl border-2 border-primary p-5">
      <h2 id="directions" className="sr-only">Directions</h2>
      <Button size="xl" className="w-full text-xl" aria-expanded={open} aria-controls="direction-options" onClick={start}>
        <Navigation aria-hidden="true" /> {tr("getDirections")}
      </Button>
      {open && (
        <div id="direction-options" className="space-y-3">
          <p className="text-lg"><span className="font-bold">Address:</span> {address}</p>
          {/* Beside the About box this column is too narrow for both buttons in one row. */}
          <div className="flex flex-col gap-3 md:flex-row lg:flex-col">
            <Button asChild size="xl" className="flex-1 rounded-xl border-4 border-talk-foreground/40 bg-talk font-bold text-talk-foreground shadow hover:bg-talk/90">
              <a href={mapsUrl(dest, "walking", hl, origin)} target="_blank" rel="noopener noreferrer">
                <Footprints aria-hidden="true" /> Walking Directions<span className="sr-only"> to {name}, opens Google Maps in a new tab</span>
              </a>
            </Button>
            <Button asChild size="xl" className="flex-1">
              <a href={mapsUrl(dest, "driving", hl, origin)} target="_blank" rel="noopener noreferrer">
                <Car aria-hidden="true" /> Driving Directions<span className="sr-only"> to {name}, opens Google Maps in a new tab</span>
              </a>
            </Button>
          </div>
        </div>
      )}
      <Button size="lg" variant="talk" className="min-h-16 w-full whitespace-normal border-2" aria-label={recorder.status === "recording" ? "Stop and apply voice command" : "Press to speak: search restaurants, walk, drive or cancel"} aria-pressed={recorder.status === "recording"} disabled={recorder.status === "transcribing"} onClick={() => void onVoice()}>
        {recorder.status === "recording" ? <Square aria-hidden="true" /> : <Mic aria-hidden="true" />}
        {recorder.status === "recording" ? "Listening — stop and apply voice command" : recorder.status === "transcribing" ? "Processing…" : "Voice command: say walk, drive or cancel"}
      </Button>
      {pending && (
        <div className="space-y-2">
          <p className="text-lg font-bold" aria-hidden="true">Opening {label(pending)} directions in {count}…</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button size="lg" variant="destructive" className="min-h-12 flex-1" onClick={() => cancel()}>Cancel navigation</Button>
            <Button size="lg" variant="outline" className="min-h-12 flex-1 border-2" onClick={() => prepare(pending === "walking" ? "driving" : "walking")}>
              Switch to {pending === "walking" ? "driving" : "walking"}
            </Button>
          </div>
        </div>
      )}
      {heard && <p className="break-words">{tr("youSaid", { text: heard })}</p>}
      <p role="status" aria-live="polite" className="min-h-6 font-semibold">{recorder.error ?? (recorder.status === "recording" ? tr("listening") : status)}</p>
    </section>
  );
}
