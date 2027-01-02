import { useId, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { EyeOff, Flag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { reportReview } from "@/lib/review-reports.functions";
import { REPORT_REASONS, hideReviewer, showHiddenReviews, useAnyHidden, type ReportReason } from "@/lib/review-safety";
import { storeCopy, withName } from "@/lib/store-copy";

/** Report a customer review to the administrator, or hide that reviewer on this device. */
export function ReviewActions({ review }: { review: { id: string; user_id: string | null; author_name: string } }) {
  const c = storeCopy(useLang());
  const id = useId();
  const queryClient = useQueryClient();
  const send = useServerFn(reportReview);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>("offensive");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const submit = async () => {
    setBusy(true);
    const ok = await send({ data: { reviewId: review.id, reason } }).then((r) => r.ok, () => false);
    setBusy(false);
    setStatus(ok ? c.reported : c.reportFailed);
    if (ok) setOpen(false);
  };
  const hide = () => {
    hideReviewer(review);
    // This card disappears, so the confirmation is announced from the page's own message area.
    toast.success(c.hiddenNow);
    void queryClient.invalidateQueries({ queryKey: ["restaurants"] });
  };

  return (
    <div className="mt-3 space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="ghost" size="sm" className="h-auto min-h-11 whitespace-normal underline" aria-expanded={open} aria-controls={id} aria-label={withName(c.reportBy, review.author_name)} onClick={() => { setOpen(!open); setStatus(""); }}>
          <Flag aria-hidden="true" /> {c.report}
        </Button>
        <Button type="button" variant="ghost" size="sm" className="h-auto min-h-11 whitespace-normal underline" onClick={hide}>
          <EyeOff aria-hidden="true" /> {review.user_id ? withName(c.hideAuthor, review.author_name) : c.hideReview}
        </Button>
      </div>
      {open && (
        <fieldset id={id} className="space-y-1 rounded-lg border-2 p-3">
          <legend className="px-1 font-semibold">{c.reportWhy}</legend>
          {REPORT_REASONS.map((value) => (
            <label key={value} className="flex min-h-11 items-center gap-3">
              <input type="radio" name={`${id}-reason`} value={value} checked={reason === value} onChange={() => setReason(value)} className="size-5 accent-primary" />
              {c.reasons[value]}
            </label>
          ))}
          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="button" className="min-h-11" disabled={busy} onClick={() => void submit()}>{c.send}</Button>
            <Button type="button" variant="outline" className="min-h-11" onClick={() => setOpen(false)}>{c.cancel}</Button>
          </div>
        </fieldset>
      )}
      <p role="status" aria-live="polite" className="font-semibold">{status}</p>
    </div>
  );
}

/** Brings hidden reviews back; shown only when this visitor has hidden some. */
export function HiddenReviewsNotice() {
  const c = storeCopy(useLang());
  const queryClient = useQueryClient();
  if (!useAnyHidden()) return null;
  return (
    <p className="flex flex-wrap items-center gap-3">
      {c.someHidden}
      <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal" onClick={() => { showHiddenReviews(); void queryClient.invalidateQueries({ queryKey: ["restaurants"] }); }}>{c.showHidden}</Button>
    </p>
  );
}
