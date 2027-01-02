import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/lib/auth";
import { useServerFn } from "@tanstack/react-start";
import { IOS_PROVIDERS, browserSignIn, type AppProvider } from "@/lib/app-handoff";
import { exchangeAppHandoff } from "@/lib/app-handoff.functions";
import { IS_IOS_APP, publicOrigin } from "@/lib/ios-app";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Sign in — EYVOYA" },
      { name: "robots", content: "noindex" },
      { name: "description", content: "Sign in or create an EYVOYA account to write restaurant reviews." },
      { property: "og:title", content: "Sign in — EYVOYA" },
      { property: "og:description", content: "Sign in to write restaurant reviews." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user) navigate({ to: "/" });
  }, [user, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: publicOrigin(), data: { display_name: name } },
      });
      if (error) toast.error(error.message);
      else setMessage(`Check your email and open the confirmation link to finish creating your account.${IS_IOS_APP ? " Then come back to this app and sign in." : ""}`);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) toast.error(error.message);
    }
    setBusy(false);
  };

  const exchange = useServerFn(exchangeAppHandoff);
  /** The iPhone app signs in through the phone's browser and comes back with a single-use code. */
  const appSignIn = async (provider: AppProvider) => {
    setBusy(true);
    setMessage("");
    const failed = "Sign-in did not finish. Please try again, or sign in with your email.";
    try {
      const back = await browserSignIn(provider);
      if (!back) { setMessage("Sign-in was cancelled."); return; }
      const { tokenHash } = await exchange({ data: back });
      const { error } = tokenHash ? await supabase.auth.verifyOtp({ type: "magiclink", token_hash: tokenHash }) : { error: true };
      if (error) setMessage(failed);
    } catch { setMessage(failed); } finally { setBusy(false); }
  };

  const social = async (provider: "google") => {
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) toast.error(String(result.error.message ?? result.error));
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-3xl font-bold">{mode === "signin" ? "Sign in" : "Create an account"}</h1>
      <p role="status" aria-live="polite" className="font-semibold">{message}</p>
      <form onSubmit={submit} className="space-y-4">
        {mode === "signup" && (
          <div className="space-y-1">
            <label htmlFor="name" className="font-semibold">Your name (shown on reviews)</label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" className="min-h-12 border-2 text-lg" />
          </div>
        )}
        <div className="space-y-1">
          <label htmlFor="email" className="font-semibold">Email</label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className="min-h-12 border-2 text-lg" />
        </div>
        <div className="space-y-1">
          <label htmlFor="password" className="font-semibold">Password</label>
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete={mode === "signin" ? "current-password" : "new-password"} className="min-h-12 border-2 text-lg" />
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
        </Button>
      </form>
      {(!IS_IOS_APP || IOS_PROVIDERS.length > 0) && (
        <div className="space-y-3">
          {IS_IOS_APP
            ? IOS_PROVIDERS.map((provider) => (
              <Button key={provider} variant="outline" size="lg" className="w-full" disabled={busy} onClick={() => void appSignIn(provider)}>Continue with {provider === "google" ? "Google" : "Apple"}</Button>
            ))
            : <Button variant="outline" size="lg" className="w-full" onClick={() => social("google")}>Continue with Google</Button>}
        </div>
      )}
      <Button variant="link" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>
        {mode === "signin" ? "New here? Create an account" : "Already have an account? Sign in"}
      </Button>
    </div>
  );
}
