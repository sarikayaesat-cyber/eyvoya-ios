import { Volume2, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang, t } from "@/lib/i18n";
import { TEAM_COPY, TEAM_NAMES } from "@/lib/team";
import { useSpeaker } from "@/lib/use-voice";

export function TeamSection() {
  const lang = useLang();
  const copy = TEAM_COPY[lang];
  const speaker = useSpeaker();
  return <section aria-labelledby="team-title" className="space-y-5 border-t border-border pt-8">
    <h2 id="team-title" className="text-2xl font-bold">{copy.title}</h2>
    <div className="space-y-2">
      <h3 className="text-xl font-bold"><span lang="tr">{TEAM_NAMES[0]}</span> — {copy.founder}</h3>
      <p className="text-lg leading-relaxed">{copy.vision}</p>
    </div>
    <div className="space-y-2">
      <h3 className="text-xl font-bold">{copy.thanks}</h3>
      <p className="text-lg leading-relaxed">{copy.support}</p>
    </div>
    <div className="flex flex-wrap gap-3">
      <Button size="lg" variant="outline" onClick={() => void speaker.speak(`${copy.title}. ${copy.vision} ${copy.support}`)}><Volume2 aria-hidden="true" />{t("listen", {}, lang)}</Button>
      {speaker.speaking && <Button size="lg" variant="outline" onClick={speaker.stop}><Square aria-hidden="true" />{t("stopReading", {}, lang)}</Button>}
    </div>
    <p role="status" aria-live="polite">{speaker.error}</p>
  </section>;
}