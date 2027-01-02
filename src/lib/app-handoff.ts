// Browser sign-in for the iPhone app. Google refuses to sign people in inside an app's own window, so the app opens
// eyvoya.com/app-sign-in in the phone's browser and receives a sealed, single-use, five-minute code back.
// Only the app that started the sign-in holds the secret (verifier) that opens the code.
import { z } from "zod";
import { APP_RETURN_URL, SITE_ORIGIN } from "./ios-app";
import { loadBrowser } from "./ios-native";

export const APP_PROVIDERS = ["google", "apple"] as const;
export type AppProvider = (typeof APP_PROVIDERS)[number];
/** Social buttons in the iPhone app. The owner chose email/password only; website and Android keep Google. */
export const IOS_PROVIDERS: readonly AppProvider[] = [];

const token = z.string().regex(/^[\w-]{43}$/);
export const challengeSchema = z.object({ challenge: token });
export const exchangeSchema = z.object({ code: z.string().min(20).max(2000), verifier: token });

export const base64url = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const challengeFor = async (verifier: string): Promise<string> =>
  base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));

/** The code carried by the return link, or null for any other link. */
export function codeFromReturn(url: string): string | null {
  return url.startsWith(`${APP_RETURN_URL}?`) ? new URLSearchParams(url.slice(APP_RETURN_URL.length + 1)).get("code") : null;
}

/** Opens the phone's browser and resolves with the return code, or null when the visitor closes it. */
export async function browserSignIn(provider: AppProvider): Promise<{ code: string; verifier: string } | null> {
  const { browser, app } = await loadBrowser();
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = await challengeFor(verifier);
  let settle!: (code: string | null) => void;
  const answer = new Promise<string | null>((resolve) => { settle = resolve; });
  const returned = await app.addListener("appUrlOpen", ({ url }) => { const code = codeFromReturn(url); if (code) settle(code); });
  // The page closes a moment before the return link arrives, so closing alone waits briefly.
  const closed = await browser.addListener("browserFinished", () => { setTimeout(() => settle(null), 1500); });
  try {
    await browser.open({ url: `${SITE_ORIGIN}/app-sign-in?${new URLSearchParams({ provider, challenge }).toString()}` });
    const code = await answer;
    if (code) await browser.close().catch(() => undefined);
    return code ? { code, verifier } : null;
  } finally {
    await Promise.all([returned.remove(), closed.remove()]);
  }
}
