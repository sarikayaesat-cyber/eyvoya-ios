import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Check, Globe, Pause, Play, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSpeaker } from "@/lib/use-voice";
import { LANGS, langInfo, setLang, useLang, type Lang } from "@/lib/i18n";
import { GUIDES, GUIDE_FLAGS, guideSpeech } from "@/lib/guide-content";

export const Route = createFileRoute("/guide")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "App Features and User Guide — EYVOYA" },
      { name: "description", content: "Learn how to use EYVOYA: voice search, location selection, restaurant information, directions, reviews and voice reviews across Australia." },
      { property: "og:title", content: "App Features and User Guide — EYVOYA" },
      { property: "og:description", content: "How to use EYVOYA, the accessible, voice-friendly restaurant discovery platform." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UserGuide,
});

function UserGuide() {
  const speaker = useSpeaker();
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const guide = GUIDES[lang] ?? GUIDES.en;
  const info = langInfo(lang);
  const choose = (c: Lang) => {
    speaker.stop();
    setLang(c);
    setOpen(false);
  };
  return (
    <div className="space-y-8" lang={info.tag} dir={info.dir}>
      <div className="space-y-3">
        <Button size="lg" className="min-h-16 w-full text-xl font-bold sm:w-auto" aria-expanded={open} aria-controls="guide-languages" onClick={() => setOpen((o) => !o)}>
          <Globe aria-hidden="true" className="size-6" /> {guide.ui.select}
        </Button>
        <p className="text-lg font-semibold" role="status">
          {guide.ui.current}: <span aria-hidden="true">{GUIDE_FLAGS[lang]}</span> {info.native}
        </p>
        {open && (
          <div id="guide-languages" role="radiogroup" aria-label={guide.ui.select} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {LANGS.map((l) => {
              const selected = l.code === lang;
              return (
                <Button
                  key={l.code}
                  role="radio"
                  aria-checked={selected}
                  lang={l.tag}
                  variant={selected ? "default" : "outline"}
                  size="lg"
                  className="min-h-14 justify-start border-2 text-lg"
                  onClick={() => choose(l.code)}
                >
                  <span aria-hidden="true" className="text-2xl">{GUIDE_FLAGS[l.code]}</span>
                  <span>{l.native}</span>
                  {selected && <Check aria-hidden="true" className="ms-auto" />}
                </Button>
              );
            })}
          </div>
        )}
      </div>
      <Button asChild variant="outline" size="lg">
        <Link to="/"><ArrowLeft aria-hidden="true" /> {guide.ui.home}</Link>
      </Button>
      <header className="space-y-3">
        <h1 className="text-3xl font-bold">{guide.ui.title}</h1>
        <p className="text-lg text-muted-foreground">{guide.ui.intro}</p>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" className="min-h-14 text-lg font-bold" onClick={() => void speaker.speak(guideSpeech(guide))}>
            <Volume2 aria-hidden="true" /> {guide.ui.listen}
          </Button>
          <Button variant="outline" size="lg" className="min-h-14 border-2 text-lg font-bold" disabled={speaker.speaking && !speaker.paused}
            onClick={() => (speaker.speaking ? speaker.resume() : void speaker.speak(guideSpeech(guide)))}>
            <Play aria-hidden="true" /> {guide.ui.play}
          </Button>
          <Button variant="outline" size="lg" className="min-h-14 border-2 text-lg font-bold" disabled={!speaker.speaking || speaker.paused} onClick={speaker.pause}>
            <Pause aria-hidden="true" /> {guide.ui.pause}
          </Button>
          <Button variant="outline" size="lg" className="min-h-14 border-2 text-lg font-bold" disabled={!speaker.speaking} onClick={speaker.stop}>
            <Square aria-hidden="true" /> {guide.ui.stop}
          </Button>
        </div>
        <p role="status" aria-live={speaker.speaking ? "off" : "polite"}>{speaker.error}</p>
      </header>
      {guide.sections.map((s) => (
        <section key={s.id} aria-labelledby={`guide-${s.id}`} className="space-y-3">
          <h2 id={`guide-${s.id}`} className="text-2xl font-bold">{s.title}</h2>
          {s.blocks.map((b, i) =>
            "p" in b ? (
              <p key={i} className="text-lg">{b.p}</p>
            ) : (
              <div key={i} className="space-y-2">
                <h3 className="text-xl font-semibold">{b.h}</h3>
                <ul className="list-disc space-y-1 ps-6 text-lg">
                  {b.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ),
          )}
        </section>
      ))}
    </div>
  );
}
