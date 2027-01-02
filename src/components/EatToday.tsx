import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Pause, Play, Search, Square, Utensils, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlaceCard } from "@/components/PlaceCard";
import { getLang, useLang, useT } from "@/lib/i18n";
import type { CurrentLocation } from "@/lib/current-location";
import { restaurantsQuery } from "@/lib/restaurants";
import { useQueryClient } from "@tanstack/react-query";
import { useRecorder, type useSpeaker } from "@/lib/use-voice";
import { eatCopy, eatSpeech, eatToday, type Area, type EatAnswer } from "@/lib/eat-today";

/** Location is chosen in My Location; here only a place named in the request narrows the search. */
const ANYWHERE: Area = { country: "AU", city: "", suburb: "" };

type Phase = "idle" | "prompting" | "listening" | "processing" | "responding";

export function EatToday({ location, say, speaker, onStart, onBusy, disabled }: {
  location: CurrentLocation | null;
  say: (text: string) => Promise<unknown>;
  speaker: ReturnType<typeof useSpeaker>;
  onStart: () => void;
  onBusy: (busy: boolean) => void;
  disabled: boolean;
}) {
  const lang = useLang();
  const c = eatCopy(lang);
  const tr = useT();
  const recorder = useRecorder({ captureAudio: false });
  const queryClient = useQueryClient();
  const [phase, setPhase] = useState<Phase>("idle");
  const [opened, setOpened] = useState(false);
  const [status, setStatus] = useState("");
  const [heard, setHeard] = useState("");
  const [typed, setTyped] = useState("");
  const [answer, setAnswer] = useState<EatAnswer | null>(null);
  /** Each press starts a new run; a stopped or replaced run must not speak or listen later. */
  const run = useRef(0);
  /** The food last asked for, so a follow-up such as "the highest rated one" refers to it. */
  const lastFood = useRef("");
  const resultsRef = useRef<HTMLDivElement>(null);
  useEffect(() => { onBusy(phase !== "idle"); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [phase]);

  const respond = async (text: string) => {
    const id = ++run.current;
    setPhase("processing"); setStatus(eatCopy(getLang()).processing);
    // Always the real list, even if the page is still loading it.
    const rows = await queryClient.ensureQueryData(restaurantsQuery);
    if (run.current !== id) return;
    const ans = eatToday(text, rows, ANYWHERE, location, getLang(), Date.now(), lastFood.current);
    if (ans.carry) lastFood.current = ans.carry;
    setAnswer(ans);
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
    const msg = eatSpeech(ans, getLang());
    setStatus(msg);
    setPhase("responding");
    await say(msg);
    if (run.current === id) setPhase("idle");
  };

  const press = async () => {
    const cc = eatCopy(getLang());
    if (phase === "listening") {
      const id = run.current;
      setPhase("processing"); setStatus(cc.processing);
      const text = await recorder.finish();
      if (run.current !== id) return;
      if (!text) { setStatus(cc.notHeard); setPhase("responding"); await say(cc.notHeard); if (run.current === id) setPhase("idle"); return; }
      setHeard(text);
      await respond(text);
      return;
    }
    if (phase !== "idle") return;
    onStart();
    const id = ++run.current;
    setOpened(true); setPhase("prompting"); setStatus(cc.prompt);
    // Speak first so the microphone does not record EYVOYA's own voice.
    await say(cc.prompt);
    if (run.current !== id) return;
    if (!(await recorder.start())) {
      if (run.current !== id) return;
      setStatus(cc.noMic); setPhase("responding");
      document.getElementById("eat-typed")?.focus();
      await say(cc.noMic);
      if (run.current === id) setPhase("idle");
      return;
    }
    if (run.current !== id) { void recorder.finish(); return; }
    setPhase("listening"); setStatus(cc.listening);
  };

  const stop = async () => {
    run.current++;
    const wasListening = phase === "listening";
    speaker.stop();
    setPhase("idle"); setStatus(eatCopy(getLang()).stopped);
    if (wasListening) await recorder.finish();
  };


  const active = phase !== "idle";
  const label = phase === "listening" ? c.btnListening : phase === "processing" ? c.btnProcessing : phase === "idle" ? c.title : c.btnResponding;

  return (
    <section aria-labelledby="eat-title" className="space-y-3 rounded-2xl border-2 border-eat bg-eat-soft p-4 text-center sm:p-6">
      <h2 id="eat-title" className="text-2xl font-bold text-eat">{c.title}</h2>
      <div className="flex flex-col items-center gap-3">
        <Button
          size="xl"
          data-status={phase}
          aria-pressed={phase === "listening"}
          aria-describedby="eat-desc"
          disabled={disabled || phase === "processing"}
          onClick={() => void press()}
          className={`min-h-28 w-full max-w-sm flex-col whitespace-normal text-xl text-white shadow-md transition-all duration-300 ease-out active:scale-95 md:max-w-lg md:text-2xl [&_svg]:size-10 ${active ? "scale-[1.02] bg-primary ring-4 ring-eat ring-offset-2 hover:bg-primary" : "bg-eat hover:bg-eat/90"}`}
        >
          {phase === "listening" ? <Mic aria-hidden="true" className="animate-pulse" /> : phase === "processing" ? <Loader2 aria-hidden="true" className="animate-spin" /> : phase === "idle" ? <Utensils aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
          <span className="text-center leading-tight">{label}</span>
        </Button>
        <p id="eat-desc" className="max-w-sm text-lg font-semibold md:max-w-lg">{c.desc}</p>
        {active && (
          <div className="flex flex-wrap justify-center gap-2">
            {(phase === "prompting" || phase === "responding") && speaker.speaking && (
              <Button variant="outline" size="lg" className="min-h-12 border-2 border-eat" onClick={speaker.paused ? speaker.resume : speaker.pause}>
                {speaker.paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />} {speaker.paused ? tr("resumeReading") : tr("pauseReading")}
              </Button>
            )}
            <Button variant="outline" size="lg" className="min-h-12 border-2 border-eat" onClick={() => void stop()}>
              <Square aria-hidden="true" /> {c.stop}
            </Button>
          </div>
        )}
        {heard && <p className="break-words">{tr("youSaid", { text: heard })}</p>}
        <p role="status" aria-live={speaker.speaking ? "off" : "polite"} className="min-h-7 max-w-xl font-semibold">{recorder.error ?? status}</p>
      </div>

      {opened && (
        <div className="mx-auto max-w-xl space-y-4 text-start">
          <form className="flex flex-col gap-2 sm:flex-row sm:items-end" onSubmit={(e) => { e.preventDefault(); onStart(); setHeard(""); void respond(typed); }}>
            <div className="flex-1">
              <label htmlFor="eat-typed" className="block font-semibold">{c.typeLabel}</label>
              <Input id="eat-typed" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={c.typeHint} className="min-h-12 border-2 bg-card text-lg" />
            </div>
            <Button type="submit" size="lg" className="min-h-12 bg-eat text-white hover:bg-eat/90"><Search aria-hidden="true" /> {c.find}</Button>
          </form>
        </div>
      )}

      {answer && !answer.picks.length && answer.alternatives.length > 0 && (
        <div ref={resultsRef} className="space-y-2">
          <h3 className="text-xl font-bold text-eat">{c.tryAltTitle}</h3>
          <ul className="flex flex-wrap justify-center gap-2">
            {answer.alternatives.map((food) => (
              <li key={food}>
                <Button variant="outline" size="lg" className="min-h-12 border-2 border-eat bg-card" onClick={() => { onStart(); setHeard(""); setTyped(food); void respond(food); }}>{food}</Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {answer && answer.picks.length > 0 && (
        <div ref={resultsRef} className="space-y-3 text-start">
          <h3 className="text-xl font-bold text-eat">{c.results}</h3>
          <ol className="grid gap-4 lg:grid-cols-2">
            {answer.picks.map((p, i) => <li key={p.r.id}><PlaceCard pick={p} index={i} tone="eat" location={location} say={say} /></li>)}
          </ol>
        </div>
      )}

    </section>
  );
}
