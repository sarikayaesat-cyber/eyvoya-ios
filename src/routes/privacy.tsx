import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowLeft, Pause, Play, RotateCcw, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSpeaker } from "@/lib/use-voice";
import { useLang, useT } from "@/lib/i18n";
import { ABOUT_LABELS } from "@/lib/about-content";
import { GUIDES } from "@/lib/guide-content";
import {
  PRIVACY_COPYRIGHT,
  PRIVACY_CONTACT_EMAIL,
  PRIVACY_EFFECTIVE_DATE,
  PRIVACY_LABELS,
  PRIVACY_SECTIONS,
  PRIVACY_TITLE,
  privacySpeech,
} from "@/lib/privacy-content";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Privacy Policy — EYVOYA" },
      { name: "description", content: "How EYVOYA collects, uses and protects your information, including voice, location and review data." },
      { property: "og:title", content: "Privacy Policy — EYVOYA" },
      { property: "og:description", content: "How EYVOYA collects, uses and protects your information, including voice, location and review data." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://eyvoya.com/privacy" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://eyvoya.com/privacy" }],
  }),
  component: PrivacyPolicy,
});

function PrivacyPolicy() {
  const lang = useLang();
  const tr = useT();
  const ui = GUIDES[lang].ui;
  const copy = ABOUT_LABELS[lang];
  const speaker = useSpeaker();

  // Stop the previous reading when leaving the page.
  useEffect(() => speaker.stop, [speaker.stop]);

  const listen = () => void speaker.speak(privacySpeech(), "en");

  return (
    // The policy text is English only, so it stays left-to-right and is pronounced as English
    // even when the app language is Arabic or another language.
    <div className="space-y-8" lang="en" dir="ltr">
      <Button asChild variant="outline" size="lg">
        <Link to="/"><ArrowLeft aria-hidden="true" />{ui.home}</Link>
      </Button>

      <header className="space-y-2">
        <h1 className="text-3xl font-bold">{PRIVACY_TITLE}</h1>
        {lang !== "en" && <p className="text-xl font-semibold text-muted-foreground" lang={lang} dir="auto">{PRIVACY_LABELS[lang]}</p>}
        <p className="text-lg">Effective date: {PRIVACY_EFFECTIVE_DATE}</p>
        {lang !== "en" && <p className="text-lg">This policy is written in English. Use the Listen button to hear it read aloud.</p>}
      </header>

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

      {PRIVACY_SECTIONS.map((section) => (
        <section key={section.id} aria-labelledby={`privacy-${section.id}`} className="space-y-3">
          <h2 id={`privacy-${section.id}`} className="text-2xl font-bold">{section.title}</h2>
          {(section.paragraphs ?? []).map((paragraph) => <p key={paragraph} className="text-lg leading-relaxed">{paragraph}</p>)}
          {section.bullets && (
            <ul className="list-disc space-y-2 ps-6 text-lg leading-relaxed">
              {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
            </ul>
          )}
          {(section.subsections ?? []).map((sub) => (
            <div key={sub.id} className="space-y-3 pt-2">
              <h3 id={`privacy-${sub.id}`} className="text-xl font-bold">{sub.title}</h3>
              {(sub.paragraphs ?? []).map((paragraph) => <p key={paragraph} className="text-lg leading-relaxed">{paragraph}</p>)}
              {sub.bullets && (
                <ul className="list-disc space-y-2 ps-6 text-lg leading-relaxed">
                  {sub.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              )}
            </div>
          ))}
        </section>
      ))}

      <p className="text-lg font-semibold">
        <a href={`mailto:${PRIVACY_CONTACT_EMAIL}`} className="underline">{PRIVACY_CONTACT_EMAIL}</a>
      </p>
      <p className="text-muted-foreground">{PRIVACY_COPYRIGHT}</p>
    </div>
  );
}
