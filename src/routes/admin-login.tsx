import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { requestAdminPasswordReset } from "@/lib/password-recovery";
import { publicOrigin } from "@/lib/ios-app";

export const Route = createFileRoute("/admin-login")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Admin Login — EYVOYA" },
      { name: "description", content: "Platform owner login for the EYVOYA admin dashboard." },
      { property: "og:title", content: "Admin Login — EYVOYA" },
      { property: "og:description", content: "Platform owner login for EYVOYA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLogin,
});

function AdminLogin() {
  const { isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [forgot, setForgot] = useState(false);

  useEffect(() => {
    if (!loading && isAdmin) navigate({ to: "/admin" });
  }, [isAdmin, loading, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    if (forgot) {
      try {
        await requestAdminPasswordReset(email, publicOrigin());
        setMessage("If an account exists for this email, a password reset link will be sent. Check your inbox and spam folder.");
      } catch {
        setMessage("Unable to send the reset link right now. Please try again later.");
      } finally {
        setBusy(false);
      }
      return;
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      setMessage("Login failed. Check your email and password.");
      setBusy(false);
      return;
    }
    const { data: ok } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
    if (!ok) {
      await supabase.auth.signOut();
      setMessage("Access denied. This login is only for the platform owner.");
      setBusy(false);
      return;
    }
    navigate({ to: "/admin" });
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="flex items-center gap-2 text-3xl font-bold">
        <ShieldCheck aria-hidden="true" className="size-8" /> Admin Login
      </h1>
      <p className="text-muted-foreground">For the EYVOYA platform owner only. Restaurant owners and reviewers should use Sign in.</p>
      <p role="status" aria-live="polite" className="min-h-7 font-semibold text-destructive">{message}</p>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="admin-email" className="font-semibold">Owner email</label>
          <Input id="admin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" className="min-h-12 border-2 text-lg" />
        </div>
        {!forgot && <div className="space-y-1">
          <label htmlFor="admin-password" className="font-semibold">Password</label>
          <Input id="admin-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" className="min-h-12 border-2 text-lg" />
        </div>}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? "Please wait…" : forgot ? "Send password reset link" : "Log in to admin dashboard"}
        </Button>
      </form>
      <Button variant="link" className="min-h-11" disabled={busy} onClick={() => { setForgot(!forgot); setMessage(""); setPassword(""); }}>
        {forgot ? "Back to Admin Login" : "Forgot password?"}
      </Button>
    </div>
  );
}
