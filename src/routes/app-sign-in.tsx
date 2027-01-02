import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { APP_PROVIDERS, type AppProvider } from "@/lib/app-handoff";
import { createAppHandoff } from "@/lib/app-handoff.functions";
import { APP_RETURN_URL } from "@/lib/ios-app";

const PENDING = "eyvoya-app-sign-in";

export const Route = createFileRoute("/app-sign-in")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Sign in to the EYVOYA app" },
      { name: "robots", content: "noindex" },
      { name: "description", content: "Sign in to the EYVOYA iPhone and iPad app." },
      { property: "og:title", content: "Sign in to the EYVOYA app" },
      { property: "og:description", content: "Sign in to the EYVOYA iPhone and iPad app." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { provider?: AppProvider; challenge?: string } => {
    const provider = APP_PROVIDERS.find((p) => p === s["provider"]);
    return { ...(provider ? { provider } : {}), ...(typeof s["challenge"] === "string" ? { challenge: s["challenge"] } : {}) };
  },
  component: AppSignIn,
});

/** Opened by the iPhone app in the phone's browser; signs in, then hands a single-use code back to the app. */
function AppSignIn() {
  const { provider, challenge } = Route.useSearch();
  const createCode = useServerFn(createAppHandoff);
  const [returnUrl, setReturnUrl] = useState("");
  const [message, setMessage] = useState("Signing you in…");
  const begun = useRef(false);

  useEffect(() => {
    if (begun.current) return;
    begun.current = true;
    const failed = () => setMessage("Sign-in did not finish. Close this page and try again in the EYVOYA app.");
    const run = async () => {
      if (provider && challenge) {
        // Always ask which account: a session left in this browser must not decide who signs in to the app.
        sessionStorage.setItem(PENDING, challenge);
        const result = await lovable.auth.signInWithOAuth(provider, {
          redirect_uri: `${window.location.origin}/app-sign-in`,
          ...(provider === "google" ? { extraParams: { prompt: "select_account" } } : {}),
        });
        if (result.redirected) return;
        if (result.error) return failed();
      }
      const pending = sessionStorage.getItem(PENDING);
      sessionStorage.removeItem(PENDING);
      const { data } = await supabase.auth.getUser();
      if (!pending || !data.user) return failed();
      const { code } = await createCode({ data: { challenge: pending } });
      if (!code) return failed();
      // The app gets its own session; nothing stays signed in on this page.
      await supabase.auth.signOut({ scope: "local" });
      const url = `${APP_RETURN_URL}?${new URLSearchParams({ code }).toString()}`;
      setReturnUrl(url);
      setMessage("You are signed in. Returning to EYVOYA…");
      window.location.href = url;
    };
    run().catch(failed);
  }, [provider, challenge, createCode]);

  return (
    <div className="mx-auto max-w-md space-y-6 text-center">
      <h1 className="text-3xl font-bold">Sign in to the EYVOYA app</h1>
      <p role="status" aria-live="polite" className="text-lg font-semibold">{message}</p>
      {returnUrl && <Button asChild size="xl" className="w-full"><a href={returnUrl}>Return to EYVOYA</a></Button>}
    </div>
  );
}
