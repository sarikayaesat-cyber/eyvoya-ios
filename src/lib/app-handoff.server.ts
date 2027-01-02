import { base64url, challengeFor } from "./app-handoff";

const LIFETIME_MS = 5 * 60_000;
type Sealed = { token: string; challenge: string; expires: number };

async function sealingKey(secret: string): Promise<CryptoKey> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`app-handoff:${secret}`));
  return crypto.subtle.importKey("raw", digest, "AES-GCM", false, ["encrypt", "decrypt"]);
}
const fromBase64url = (text: string) => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

/** Seals a single-use sign-in token so only the app that made `challenge` can use it. */
export async function sealHandoff(token: string, challenge: string, secret: string, now = Date.now()): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const body: Sealed = { token, challenge, expires: now + LIFETIME_MS };
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await sealingKey(secret), new TextEncoder().encode(JSON.stringify(body))));
  const out = new Uint8Array(iv.length + data.length);
  out.set(iv);
  out.set(data, iv.length);
  return base64url(out);
}

/** Returns the token, or null when the code is altered, expired or belongs to a different app session. */
export async function openHandoff(code: string, verifier: string, secret: string, now = Date.now()): Promise<string | null> {
  try {
    const bytes = fromBase64url(code);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, await sealingKey(secret), bytes.slice(12));
    const body = JSON.parse(new TextDecoder().decode(plain)) as Sealed;
    return body.expires > now && body.challenge === (await challengeFor(verifier)) ? body.token : null;
  } catch {
    return null;
  }
}
