import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { isRecoveryHash, resetRecoveredPassword } from "@/lib/password-recovery";

export const Route = createFileRoute("/reset-password")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: "Reset your password — EYVOYA" },
    { name: "description", content: "Securely reset your EYVOYA account password using your email recovery link." },
    { property: "og:title", content: "Reset your password — EYVOYA" },
    { property: "og:description", content: "Secure password recovery for EYVOYA accounts." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: ResetPassword,
});

function ResetPassword() {
  const { loading, isPasswordRecovery } = useAuth();
  const queryClient = useQueryClient();
  const [hashRecovery, setHashRecovery] = useState(false);
  const [status, setStatus] = useState<"checking" | "invalid" | "ready" | "saved">("checking");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => { setHashRecovery(isRecoveryHash(window.location.hash)); }, []);
  const recovery = hashRecovery || isPasswordRecovery;
  useEffect(() => {
    if (loading || status === "saved") return;
    let active = true;
    if (!recovery) { setStatus("invalid"); return; }
    supabase.auth.getUser().then(({ data, error }) => {
      if (active) setStatus(!error && data.user ? "ready" : "invalid");
    }).catch(() => { if (active) setStatus("invalid"); });
    return () => { active = false; };
  }, [loading, recovery, status === "saved"]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await resetRecoveredPassword(password, confirmation, recovery && status === "ready");
      setStatus("saved");
      setPassword("");
      setConfirmation("");
      await queryClient.cancelQueries();
      queryClient.clear();
      const { error } = await supabase.auth.signOut();
      setMessage(error ? "Your password has been changed. Please sign out before signing in with your new password." : "Your password has been changed. Sign in with your new password.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to reset your password. Please request a new link.");
    } finally { setBusy(false); }
  };
  return <div className="mx-auto max-w-md space-y-6">
    <h1 className="text-3xl font-bold">Reset your password</h1>
    <p role="status" aria-live="polite" className="min-h-7 font-semibold">
      {message || (status === "checking" ? "Checking your reset link…" : status === "invalid" ? "This reset link is missing, invalid or expired. Request a new link from Admin Login." : "")}
    </p>
    {status === "ready" && <form onSubmit={submit} className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="new-password" className="font-semibold">New password (at least 8 characters)</label>
        <Input id="new-password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="min-h-12 border-2 text-lg" />
      </div>
      <div className="space-y-1">
        <label htmlFor="confirm-password" className="font-semibold">Confirm new password</label>
        <Input id="confirm-password" type="password" required minLength={8} autoComplete="new-password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} className="min-h-12 border-2 text-lg" />
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? "Saving…" : "Save new password"}</Button>
    </form>}
    <Button asChild variant="link" className="min-h-11"><Link to="/admin-login">Back to Admin Login</Link></Button>
  </div>;
}