import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { appPreflight, withAppCors } from "@/lib/app-cors.server";
import { base64url, challengeFor, codeFromReturn, IOS_PROVIDERS } from "@/lib/app-handoff";
import { openHandoff, sealHandoff } from "@/lib/app-handoff.server";
import { LANGS } from "@/lib/i18n";
import { iosErrorCode, iosRecognition, startedAgain } from "@/lib/ios-speech";
import { serverUrl } from "@/lib/ios-app";
import { validateLiveUpgrade } from "@/lib/live-relay.server";
import { hideReviewer, reportSchema, showHiddenReviews, visibleReviews } from "@/lib/review-safety";
import { storeCopy } from "@/lib/store-copy";

const APP = "capacitor://localhost";
const request = (path: string, origin: string, init: RequestInit = {}) => new Request(`https://eyvoya.com${path}`, { ...init, headers: { Origin: origin } });

describe("calls from the packaged iPhone app", () => {
  it("lets only the app read the online features it needs", () => {
    expect(appPreflight(request("/api/tts", APP, { method: "OPTIONS" }))?.headers.get("Access-Control-Allow-Origin")).toBe(APP);
    expect(appPreflight(request("/_serverFn/abc", APP, { method: "OPTIONS" }))?.status).toBe(204);
    expect(appPreflight(request("/admin", APP, { method: "OPTIONS" }))).toBeNull();
    expect(appPreflight(request("/api/tts", "https://example.com", { method: "OPTIONS" }))).toBeNull();
  });
  it("leaves website responses untouched and never allows cookies", () => {
    const original = new Response("ok");
    expect(withAppCors(request("/api/tts", "https://eyvoya.com"), original)).toBe(original);
    expect(withAppCors(request("/api/tts", APP), original).headers.has("Access-Control-Allow-Credentials")).toBe(false);
  });
  it("lets Start Conversation connect from the app but not from another website", () => {
    const upgrade = (origin: string) => validateLiveUpgrade(new Request("https://eyvoya.com/api/live", { headers: { Origin: origin, Upgrade: "websocket" } }));
    expect(upgrade(APP)).toBeNull();
    expect(upgrade("https://eyvoya.com")).toBeNull();
    expect(upgrade("https://example.com")?.status).toBe(403);
  });
  it("keeps website addresses relative", () => {
    expect(serverUrl("/api/tts")).toBe("/api/tts");
    expect(serverUrl("/api/tts", true)).toBe("https://eyvoya.com/api/tts");
  });
  it("uses email/password only in the packaged iPhone app", () => {
    expect(IOS_PROVIDERS).toEqual([]);
  });
});

describe("browser sign-in returning to the app", () => {
  const verifier = base64url(new Uint8Array(32).fill(7));
  it("opens only for the app that started it, within five minutes, unaltered", async () => {
    const code = await sealHandoff("token", await challengeFor(verifier), "secret", 1_000);
    expect(await openHandoff(code, verifier, "secret", 2_000)).toBe("token");
    expect(await openHandoff(code, base64url(new Uint8Array(32).fill(8)), "secret", 2_000)).toBeNull();
    expect(await openHandoff(code, verifier, "secret", 1_000 + 5 * 60_000)).toBeNull();
    expect(await openHandoff(`${code.slice(0, -2)}AA`, verifier, "secret", 2_000)).toBeNull();
    expect(code).not.toContain("token");
  });
  it("ignores links that are not the sign-in return", () => {
    expect(codeFromReturn("com.eyvoya.app://signed-in?code=abc")).toBe("abc");
    expect(codeFromReturn("com.eyvoya.app://other?code=abc")).toBeNull();
  });
});

type Listener = (event: Record<string, unknown>) => void;
function fakePhone(permission = "granted") {
  const listeners: Record<string, Listener> = {};
  const say = (event: string, data: Record<string, unknown>) => listeners[event]?.(data);
  const plugin = {
    requestPermissions: vi.fn(async () => ({ speechRecognition: permission })),
    addListener: vi.fn(async (name: string, fn: Listener) => { listeners[name] = fn; return { remove: async () => {} }; }),
    start: vi.fn(async () => ({})),
    stop: vi.fn(async () => say("listeningState", { state: "stopped" })),
    forceStop: vi.fn(async () => say("listeningState", { state: "stopped" })),
  };
  const Recognition = iosRecognition(async () => ({ plugin: plugin as never }));
  const rec = new Recognition();
  const parts: string[] = [];
  let interim = "";
  const errors: string[] = [];
  rec.onresult = (e) => {
    interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r?.isFinal && r[0]) parts.push(r[0].transcript);
      else interim = r?.[0]?.transcript ?? "";
    }
  };
  rec.onerror = (e) => errors.push(e.error);
  const ended = new Promise<void>((done) => { rec.onend = done; });
  return { rec, plugin, say, ended, errors, text: () => [...parts, interim].filter(Boolean).join(" ") };
}

describe("Apple speech recognition", () => {
  it("hears a request in the visitor's language", async () => {
    const p = fakePhone();
    p.rec.lang = "tr-TR";
    p.rec.start();
    await vi.waitFor(() => expect(p.plugin.start).toHaveBeenCalledWith(expect.objectContaining({ language: "tr-TR" })));
    p.say("partialResults", { matches: ["yakınımda"] });
    p.say("partialResults", { matches: ["yakınımda pizza"] });
    p.rec.stop();
    await p.ended;
    expect(p.text()).toBe("yakınımda pizza");
  });
  it("keeps earlier words when Apple starts a new sentence after a pause", async () => {
    const p = fakePhone();
    p.rec.start();
    await vi.waitFor(() => expect(p.plugin.start).toHaveBeenCalled());
    p.say("partialResults", { matches: ["the food was lovely"] });
    p.say("partialResults", { matches: ["friendly"] });
    p.rec.stop();
    await p.ended;
    expect(p.text()).toBe("the food was lovely friendly");
    expect(startedAgain("find pizza", "find pizza near me", 5000)).toBe(false);
  });
  it("reports a refused microphone and never opens it", async () => {
    const p = fakePhone("denied");
    p.rec.start();
    await p.ended;
    expect(p.errors).toEqual(["not-allowed"]);
    expect(p.plugin.start).not.toHaveBeenCalled();
  });
  it("ignores anything the phone still sends after cancelling", async () => {
    const p = fakePhone();
    p.rec.start();
    await vi.waitFor(() => expect(p.plugin.start).toHaveBeenCalled());
    p.rec.abort();
    p.say("partialResults", { matches: ["wrong words"] });
    await p.ended;
    expect(p.text()).toBe("");
    expect(p.plugin.forceStop).toHaveBeenCalled();
  });
  it("treats silence as silence, not as a fault", () => {
    expect(iosErrorCode("KAFASSISTANTERRORDOMAIN_1110")).toBe("no-speech");
    expect(iosErrorCode("MICROPHONE_PERMISSION_DENIED")).toBe("not-allowed");
    expect(iosErrorCode("NSURLERRORDOMAIN_-1009")).toBe("network");
  });
});

describe("reporting and hiding reviews", () => {
  const reviews = [{ id: "1", user_id: "ann" }, { id: "2", user_id: "ann" }, { id: "3", user_id: null }, { id: "4", user_id: null }];
  it("hides everything by one account, but only one review for a guest", () => {
    hideReviewer(reviews[0]!);
    expect(visibleReviews(reviews).map((r) => r.id)).toEqual(["3", "4"]);
    hideReviewer(reviews[2]!);
    expect(visibleReviews(reviews).map((r) => r.id)).toEqual(["4"]);
    showHiddenReviews();
    expect(visibleReviews(reviews)).toHaveLength(4);
  });
  it("accepts only the listed reasons", () => {
    const reviewId = "22222222-2222-4222-8222-222222222222";
    expect(reportSchema.safeParse({ reviewId, reason: "spam" }).success).toBe(true);
    expect(reportSchema.safeParse({ reviewId, reason: "delete" }).success).toBe(false);
  });
});

describe("ten languages in the iPhone app", () => {
  it("has its own wording for every new message and Apple permission", () => {
    const english = storeCopy("en");
    for (const { code } of LANGS) {
      const copy = storeCopy(code);
      if (code !== "en") for (const key of Object.keys(english) as (keyof typeof english)[]) expect(copy[key], `${code} ${key}`).not.toEqual(english[key]);
      const strings = readFileSync(resolve(process.cwd(), `ios/App/App/${code === "zh" ? "zh-Hans" : code}.lproj/InfoPlist.strings`), "utf8");
      for (const key of ["NSMicrophoneUsageDescription", "NSSpeechRecognitionUsageDescription", "NSLocationWhenInUseUsageDescription"]) expect(strings).toContain(key);
    }
  });
});
