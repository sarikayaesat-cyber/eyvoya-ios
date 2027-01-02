import { isAppOrigin } from "./ios-app";

/** The only addresses the packaged iPhone app may call from its own origin. */
const APP_PATHS = /^\/(_serverFn\/|api\/(tts|transcribe)$)/;

const fromApp = (request: Request) => {
  const origin = request.headers.get("origin");
  return isAppOrigin(origin) && APP_PATHS.test(new URL(request.url).pathname) ? origin : null;
};

/** Answers the permission question WebKit asks before a call from the app; null for every other request. */
export function appPreflight(request: Request): Response | null {
  if (request.method !== "OPTIONS") return null;
  const origin = fromApp(request);
  if (!origin) return null;
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST",
      "Access-Control-Allow-Headers": "authorization, content-type, accept, x-tsr-serverfn",
      "Access-Control-Max-Age": "7200",
      Vary: "Origin",
    },
  });
}

/** Lets the app read the answer. Website responses are returned untouched; no cookies are ever allowed. */
export function withAppCors(request: Request, response: Response): Response {
  const origin = fromApp(request);
  if (!origin) return response;
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Expose-Headers", "x-tss-serialized, x-tss-raw, content-type");
  headers.append("Vary", "Origin");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
