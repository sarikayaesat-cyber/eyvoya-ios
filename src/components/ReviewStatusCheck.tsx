import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

const LABEL: Record<string, string> = {
  pending: "is awaiting approval",
  approved: "has been approved and is now public",
  rejected: "was not approved",
};

/** Lets anyone check a review's approval status with its review code. */
export function ReviewStatusCheck() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState("");
  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult("Checking…");
    const { data, error } = await supabase.rpc("review_status", { _code: code });
    const row = data?.[0];
    if (error || !row) return setResult("No review found with that code. Please check the code and try again.");
    setResult(`Your review of ${row.restaurant_name} ${LABEL[row.status] ?? row.status}.`);
  };
  return (
    <section aria-labelledby="status-title" className="space-y-3 rounded-xl border-2 p-5">
      <h2 id="status-title" className="text-xl font-bold">Check review status</h2>
      <form onSubmit={check} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="status-code" className="sr-only">Review code</label>
        <Input id="status-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Review code, e.g. EW-1A2B3C" required maxLength={12} className="min-h-12 border-2 text-lg" />
        <Button type="submit" size="lg" className="min-h-12">Check status</Button>
      </form>
      <p role="status" aria-live="polite" className="min-h-6 font-semibold">{result}</p>
    </section>
  );
}
