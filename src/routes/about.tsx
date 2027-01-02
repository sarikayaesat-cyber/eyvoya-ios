import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Globe, Pause, Play, RotateCcw, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { aboutContent, aboutSpeech } from "@/lib/about-content";
import { LANGS, langInfo, setLang, useLang, useT, type Lang } from "@/lib/i18n";
import { GUIDES } from "@/lib/guide-content";
import { useSpeaker } from "@/lib/use-voice";

export const Route = createFileRoute("/about")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "About Us — EYVOYA" },
    { name: "description", content: "Our mission and vision for accessible, independent restaurant discovery through sound." },
    { property: "og:title", content: "About Us — EYVOYA" },
    { property: "og:description", content: "Learn about EYVOYA’s mission and vision, with listening controls in ten languages." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: AboutUs,
});

function AboutUs() {
  const lang = useLang();
  const tr = useT();
  const copy = aboutContent(lang);
  const ui = GUIDES[lang].ui;
  const info = langInfo(lang);
  const speaker = useSpeaker();
  const [languagesOpen, setLanguagesOpen] = useState(false);

  // Stop the previous language on switching and stop audio when leaving this page.
  useEffect(() => speaker.stop, [lang, speaker.stop]);

  const chooseLanguage = (code: Lang) => {
    speaker.stop();
    setLang(code);
    setLanguagesOpen(false);
  };
  const listen = () => void speaker.speak(aboutSpeech(lang));

  return (
    <div className="space-y-8" lang={info.tag} dir={info.dir}>
      <Button asChild variant="outline" size="lg">
        <Link to="/"><ArrowLeft aria-hidden="true" />{ui.home}</Link>
      </Button>
      <header className="space-y-3">
        <h1 className="text-3xl font-bold">{copy.title}</h1>
        <p className="text-xl font-bold">EYVOYA</p>
      </header>
      <div className="space-y-3">
        <Button size="lg" className="min-h-16 w-full whitespace-normal text-xl sm:w-auto" aria-expanded={languagesOpen} aria-controls="about-languages" onClick={() => setLanguagesOpen((open) => !open)}>
          <Globe aria-hidden="true" />{ui.select}
        </Button>
        <p className="text-lg font-semibold" role="status">{ui.current}: <span lang={info.tag}>{info.native}</span></p>
        {languagesOpen && (
          <ul id="about-languages" aria-label={ui.select} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {LANGS.map((language) => (
              <li key={language.code}>
                <Button variant={lang === language.code ? "default" : "outline"} size="lg" className="min-h-14 w-full justify-start border-2 text-lg" lang={language.tag} aria-pressed={lang === language.code} onClick={() => chooseLanguage(language.code)}>
                  {language.native}{lang === language.code && <Check aria-hidden="true" className="ms-auto" />}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="space-y-3">
        <div className="flex flex-wrap gap-3">
          <Button size="lg" className="min-h-14 text-lg" onClick={listen}><Volume2 aria-hidden="true" />{tr("listen")}</Button>
          <Button variant="outline" size="lg" className="min-h-14 text-lg" disabled={!speaker.speaking || speaker.paused} onClick={speaker.pause}><Pause aria-hidden="true" />{tr("pauseReading")}</Button>
          <Button variant="outline" size="lg" className="min-h-14 text-lg" disabled={!speaker.speaking || !speaker.paused} onClick={speaker.resume}><Play aria-hidden="true" />{tr("resumeReading")}</Button>
          <Button variant="outline" size="lg" className="min-h-14 text-lg" onClick={listen}><RotateCcw aria-hidden="true" />{copy.replay}</Button>
          <Button variant="outline" size="lg" className="min-h-14 text-lg" disabled={!speaker.speaking} onClick={speaker.stop}><Square aria-hidden="true" />{tr("stopReading")}</Button>
        </div>
        <p role="status" aria-live="polite">{speaker.error ?? (speaker.paused ? copy.paused : speaker.speaking ? copy.reading : copy.ready)}</p>
      </div>
      <section aria-labelledby="about-mission" className="space-y-3">
        <h2 id="about-mission" className="text-2xl font-bold">{copy.mission}</h2>
        {copy.missionParagraphs.map((paragraph) => <p key={paragraph} className="text-lg leading-relaxed">{paragraph}</p>)}
      </section>
      <section aria-labelledby="about-vision" className="space-y-3">
        <h2 id="about-vision" className="text-2xl font-bold">{copy.vision}</h2>
        {copy.visionParagraphs.map((paragraph) => <p key={paragraph} className="text-lg leading-relaxed">{paragraph}</p>)}
      </section>
    </div>
  );
}