import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowLeft, Mail, Pause, Play, RotateCcw, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteAccount } from "@/components/DeleteAccount";
import { useSpeaker } from "@/lib/use-voice";
import { useLang, useT } from "@/lib/i18n";
import { ABOUT_LABELS } from "@/lib/about-content";
import { GUIDES } from "@/lib/guide-content";
import {
  DELETION_APP,
  DELETION_DEVELOPER,
  DELETION_EMAIL,
  DELETION_LABELS,
  DELETION_MAILTO,
  DELETION_PRIVACY_URL,
  DELETION_SECTIONS,
  DELETION_SUBJECT,
  DELETION_TITLE,
  deletionSpeech,
} from "@/lib/data-deletion-content";

export const Route = createFileRoute("/data-deletion")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Data Deletion Request — EYVOYA" },
      { name: "description", content: "Ask EYVOYA to delete your personal data. Email esat_sarikaya@hotmail.com with the subject \u201cEYVOYA Data Deletion Request\u201d. No account or sign-in needed." },
      { property: "og:title", content: "Data Deletion Request — EYVOYA" },
      { property: "og:description", content: "How to ask EYVOYA to delete your personal data, without creating an account or signing in." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://eyvoya.com/data-deletion" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://eyvoya.com/data-deletion" }],
  }),
  component: DataDeletionRequest,
});

function DataDeletionRequest() {
  const lang = useLang();
  const tr = useT();
  const ui = GUIDES[lang].ui;
  const copy = ABOUT_LABELS[lang];
  const speaker = useSpeaker();

  // Stop the previous reading when leaving the page.
  useEffect(() => speaker.stop, [speaker.stop]);

  const listen = () => void speaker.speak(deletionSpeech(), "en");

  return (
    // The request text is English only, so it stays left-to-right and is pronounced as English
    // even when the app language is Arabic or another language.
    <div className="space-y-8" lang="en" dir="ltr">
      <Button asChild variant="outline" size="lg">
        <Link to="/"><ArrowLeft aria-hidden="true" />{ui.home}</Link>
      </Button>

      <header className="space-y-2">
        <h1 className="text-3xl font-bold">{DELETION_TITLE}</h1>
        {lang !== "en" && <p className="text-xl font-semibold text-muted-foreground" lang={lang} dir="auto">{DELETION_LABELS[lang]}</p>}
        <p className="text-lg leading-relaxed">Users have the right to request the deletion of their personal data associated with EYVOYA.</p>
        {lang !== "en" && <p className="text-lg">This page is written in English. Use the Listen button to hear it read aloud.</p>}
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

      <DeleteAccount />

      {DELETION_SECTIONS.map((section) => (
        <section key={section.id} aria-labelledby={`deletion-${section.id}`} className="space-y-3">
          <h2 id={`deletion-${section.id}`} className="text-2xl font-bold">{section.title}</h2>
          {(section.paragraphs ?? []).map((paragraph) => <p key={paragraph} className="text-lg leading-relaxed">{paragraph}</p>)}
          {section.bullets && (
            <ul className="list-disc space-y-2 ps-6 text-lg leading-relaxed break-anywhere">
              {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
            </ul>
          )}
          {section.id === "how-to-request" && (
            <Button asChild size="lg" className="min-h-14 whitespace-normal text-lg">
              <a href={DELETION_MAILTO}><Mail aria-hidden="true" />Email EYVOYA: <span className="break-all">{DELETION_EMAIL}</span></a>
            </Button>
          )}
          {section.id === "details" && (
            <p className="text-lg">
              <a href={DELETION_PRIVACY_URL} className="inline-flex min-h-11 items-center underline break-all">{DELETION_PRIVACY_URL}</a>
            </p>
          )}
        </section>
      ))}

      <p className="text-muted-foreground">
        Developer: {DELETION_DEVELOPER} · App: {DELETION_APP} · Email subject to use: {DELETION_SUBJECT}
      </p>
    </div>
  );
}
