import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FEEDBACK_COPY, FEEDBACK_STATUSES, type FeedbackRow, type FeedbackStatus } from "@/lib/feedback";
import { listFeedback, updateFeedbackStatus } from "@/lib/feedback.functions";
import { langInfo, useLang, useT } from "@/lib/i18n";
import { useSpeaker } from "@/lib/use-voice";

export function FeedbackAdmin() {
  const lang = useLang();
  const copy = FEEDBACK_COPY[lang];
  const tr = useT();
  const load = useServerFn(listFeedback);
  const update = useServerFn(updateFeedbackStatus);
  const qc = useQueryClient();
  const speaker = useSpeaker();
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const { data = [], isPending, isError } = useQuery({ queryKey: ["feedback-submissions"], queryFn: () => load() });
  const rows = data as FeedbackRow[];
  const changeStatus = async (id: string, value: FeedbackStatus) => {
    setBusy(id); setStatus("");
    try {
      await update({ data: { id, status: value } });
      await qc.invalidateQueries({ queryKey: ["feedback-submissions"] });
      setStatus(copy.updated);
    } catch { setStatus(copy.failed); }
    finally { setBusy(null); }
  };
  return <section className="space-y-4 pt-4" lang={langInfo(lang).tag}>
    <h2 className="text-2xl font-bold">{copy.section}</h2>
    <p role="status">{isPending ? copy.loading : isError ? copy.failed : status}</p>
    {!isPending && !isError && !rows.length && <p>{copy.empty}</p>}
    <ul className="divide-y-2 border-y-2 border-border">
      {rows.map((row) => <li key={row.id} className="space-y-3 py-5">
        <h3 className="text-xl font-bold">{copy.categories[row.category]}</h3>
        <p>{copy.date}: <time dateTime={row.created_at}>{new Date(row.created_at).toLocaleString(langInfo(lang).tag)}</time></p>
        <p className="whitespace-pre-wrap break-words text-lg" lang={langInfo(row.language).tag} dir={langInfo(row.language).dir}>{row.message}</p>
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor={`feedback-${row.id}`} className="font-semibold">{copy.status}</label>
          <Select value={row.status} disabled={busy !== null} onValueChange={(value) => {
            const selected = FEEDBACK_STATUSES.find((item) => item === value);
            if (selected) void changeStatus(row.id, selected);
          }}>
            <SelectTrigger id={`feedback-${row.id}`} className="min-h-12 w-52 border-2 text-lg"><SelectValue /></SelectTrigger>
            <SelectContent>{FEEDBACK_STATUSES.map((value) => <SelectItem key={value} value={value} className="min-h-11 text-lg">{copy.statuses[value]}</SelectItem>)}</SelectContent>
          </Select>
          <Button variant="outline" size="lg" onClick={() => void speaker.speak(`${copy.categories[row.category]}. ${row.message}`)}><Volume2 aria-hidden="true" />{tr("listen")}</Button>
          {speaker.speaking && <Button variant="outline" size="lg" onClick={speaker.stop}>{tr("stopReading")}</Button>}
        </div>
      </li>)}
    </ul>
    <p role="status">{speaker.error}</p>
  </section>;
}