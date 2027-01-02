import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Globe, Mail, Mic, Phone, Send, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CONTACT_CATEGORIES, CONTACT_VOICE } from "@/lib/contact-voice";
import { FEEDBACK_COPY, OWNER_CONTACT, feedbackSchema } from "@/lib/feedback";
import { submitFeedback } from "@/lib/feedback.functions";
import { detectLanguageRequest, langInfo, openLanguagePicker, setLang, useLang, useT } from "@/lib/i18n";
import { GUIDES } from "@/lib/guide-content";
import { useRecorder, useSpeaker } from "@/lib/use-voice";

export const Route = createFileRoute("/contact")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Contact Us — EYVOYA" },
    { name: "description", content: "Contact EYVOYA founder Esat Sarıkaya and submit requests, suggestions, complaints or general feedback." },
    { property: "og:title", content: "Contact Us — EYVOYA" },
    { property: "og:description", content: "Get in touch with EYVOYA and share your feedback in ten languages." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ContactFeedback,
});

function ContactFeedback() {
  const lang = useLang();
  const copy = FEEDBACK_COPY[lang];
  const tr = useT();
  const speaker = useSpeaker();
  const submit = useServerFn(submitFeedback);
  const [category, setCategory] = useState<(typeof CONTACT_CATEGORIES)[number]>("request");
  const voice = CONTACT_VOICE[lang];
  const recorder = useRecorder({ captureAudio: false });
  const recording = recorder.status === "recording";
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState(false);
  const requestId = useRef<string | null>(null);
  useEffect(() => speaker.stop, [lang, speaker.stop]);
  // Greet once per page visit (and again after a language change) using the free device voice.
  useEffect(() => {
    const id = setTimeout(() => void speaker.speak(`${CONTACT_VOICE[lang].greeting} ${CONTACT_VOICE[lang].listening}`), 400);
    return () => clearTimeout(id);
  }, [lang, speaker.speak]);
  const toggleMic = async () => {
    if (recording) {
      const text = await recorder.finish();
      if (!text) return;
      const requested = detectLanguageRequest(text);
      if (requested) { setLang(requested); return; }
      setMessage((current) => (current ? `${current} ${text}` : text).slice(0, 2000));
      setNotice(voice.heard);
      setError(false);
      void speaker.speak(voice.heard);
      return;
    }
    speaker.stop();
    setNotice(voice.listening);
    await recorder.start();
  };
  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    requestId.current ??= crypto.randomUUID();
    const parsed = feedbackSchema.safeParse({ id: requestId.current, category, message, language: lang });
    if (!parsed.success) { setNotice(copy.invalid); setError(true); return; }
    setBusy(true); setError(false); setNotice(copy.saving);
    try {
      const result = await submit({ data: parsed.data });
      if (!result.ok) { setNotice(copy[result.reason]); setError(true); return; }
      // Only confirm after the server reports the message is stored.
      setMessage(""); requestId.current = null; setNotice(voice.received); void speaker.speak(voice.received);
    } catch { setNotice(copy.failed); setError(true); }
    finally { setBusy(false); }
  };
  return <div className="space-y-8" lang={langInfo(lang).tag} dir={langInfo(lang).dir}>
    <Button asChild variant="outline" size="lg"><Link to="/"><ArrowLeft aria-hidden="true" />{GUIDES[lang].ui.home}</Link></Button>
    <h1 className="text-3xl font-bold">{voice.nav}</h1>
    <p className="text-xl">{voice.greeting}</p>
    <Button variant="outline" size="lg" className="min-h-14 whitespace-normal" onClick={() => { speaker.stop(); openLanguagePicker(); }}><Globe aria-hidden="true" />{tr("language")}: {langInfo(lang).native}</Button>
    <section aria-labelledby="owner-contact" className="space-y-3">
      <h2 id="owner-contact" className="text-2xl font-bold">{copy.owner}</h2>
      <ul className="space-y-3">
        <li><a className="inline-flex min-h-12 max-w-full items-center gap-2 break-all underline" href={`mailto:${OWNER_CONTACT.email}`}><Mail aria-hidden="true" className="size-5 shrink-0" /><span>{copy.email}: {OWNER_CONTACT.email}</span></a></li>
        <li><a className="inline-flex min-h-12 items-center gap-2 underline" href={OWNER_CONTACT.phoneHref}><Phone aria-hidden="true" className="size-5 shrink-0" /><span>{copy.phone}: <bdi>{OWNER_CONTACT.phone}</bdi></span></a></li>
        <li><a className="inline-flex min-h-12 items-center gap-2 underline" href={OWNER_CONTACT.socialHref} target="_blank" rel="noopener noreferrer">{copy.social}: <bdi>{OWNER_CONTACT.social}</bdi></a></li>
      </ul>
    </section>
    <section aria-labelledby="feedback-title" className="space-y-4 border-t border-border pt-6">
      <h2 id="feedback-title" className="text-2xl font-bold">{copy.section}</h2>
      <form className="space-y-4" onSubmit={(event) => void send(event)} aria-busy={busy}>
        <fieldset className="space-y-2">
          <legend className="text-lg font-semibold">{voice.categories}</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {CONTACT_CATEGORIES.map((value) => <Button key={value} type="button" size="lg" variant={category === value ? "default" : "outline"} aria-pressed={category === value} disabled={busy} className="min-h-16 border-2 text-lg whitespace-normal" onClick={() => setCategory(value)}>{copy.categories[value]}</Button>)}
          </div>
        </fieldset>
        <div className="space-y-2">
          <label htmlFor="feedback-message" className="text-lg font-semibold">{copy.message}</label>
          <Textarea id="feedback-message" value={message} onChange={(event) => setMessage(event.target.value)} required maxLength={2000} disabled={busy} className="min-h-40 border-2 text-lg" aria-invalid={error || undefined} aria-describedby="feedback-status" />
        </div>
        <Button type="button" size="lg" variant={recording ? "destructive" : "default"} aria-pressed={recording} disabled={busy || recorder.status === "transcribing"} className="min-h-20 w-full text-xl" onClick={() => void toggleMic()}>
          {recording ? <Square aria-hidden="true" /> : <Mic aria-hidden="true" />}{recording ? voice.stop : recorder.status === "transcribing" ? voice.transcribing : voice.speak}
        </Button>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="lg" className="min-h-14 whitespace-normal text-lg" disabled={busy}><Send aria-hidden="true" />{busy ? copy.saving : copy.submit}</Button>
          <Button type="button" variant="outline" size="lg" className="min-h-14" disabled={!message.trim()} onClick={() => void speaker.speak(`${copy.categories[category]}. ${message}`)}><Volume2 aria-hidden="true" />{voice.listenMsg}</Button>
          <Button type="button" variant="outline" size="lg" className="min-h-14" onClick={() => void speaker.speak(`${copy.owner}. ${copy.email}: ${OWNER_CONTACT.email}. ${copy.phone}: ${OWNER_CONTACT.phone}. ${copy.social}: ${OWNER_CONTACT.social}`)}><Volume2 aria-hidden="true" />{tr("listen")}</Button>
          {speaker.speaking && <Button type="button" variant="outline" size="lg" onClick={speaker.stop}>{tr("stopReading")}</Button>}
        </div>
        <p id="feedback-status" role="status" aria-live="polite">{recorder.error || notice || speaker.error}</p>
      </form>
    </section>
  </div>;
}