import { createServerFn } from "@tanstack/react-start";
import { REPORT_DAILY_LIMIT, reportSchema } from "./review-safety";

/** Anyone may report a review; reporting the same one twice counts once. Only the administrator can read reports. */
export const reportReview = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => reportSchema.parse(input))
  .handler(async ({ data }) => {
    const { visitorHash } = await import("./visitor-hash.server");
    const hash = await visitorHash("report");
    if (!hash) return { ok: false };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const since = new Date(Date.now() - 86_400_000).toISOString();
    const { count, error: countError } = await supabaseAdmin.from("review_reports")
      .select("id", { count: "exact", head: true }).eq("reporter_hash", hash).gte("created_at", since);
    if (countError || (count ?? 0) >= REPORT_DAILY_LIMIT) return { ok: false };
    const { error } = await supabaseAdmin.from("review_reports").insert({ review_id: data.reviewId, reason: data.reason, reporter_hash: hash });
    // 23505: this visitor already reported this review.
    return { ok: !error || error.code === "23505" };
  });
