// Free, device-native voice: the browser's built-in speech synthesis and recognition.
// Nothing here calls a paid service.
import { getLang, langTag, type Lang } from "./i18n";
import { teamSpeechSegments } from "./team";
import { homeCopy } from "./home-copy";
import { IS_IOS_APP } from "./ios-app";
import { loadSpeech } from "./ios-native";
import { iosRecognition } from "./ios-speech";
import { storeCopy } from "./store-copy";

export type VoiceEngine = "native" | "paid" | "none";

/** Picks the voice engine. With Free voice only on, paid is never chosen. */
export function chooseEngine(nativeAvailable: boolean, freeVoiceOnly: boolean): VoiceEngine {
  if (nativeAvailable) return "native";
  return freeVoiceOnly ? "none" : "paid";
}

export function nativeTtsAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

type RecognitionCtor = new () => SpeechRecognitionLike;
export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

let iosCtor: RecognitionCtor | null = null;
function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  if (IS_IOS_APP) return (iosCtor ??= iosRecognition(loadSpeech));
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function nativeSttAvailable(): boolean {
  return recognitionCtor() !== null;
}

export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function pickVoice(lang: Lang = getLang()): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const prefs = lang === "en" ? ["en-AU", "en-GB", "en-US"] : [langTag(lang)];
  for (const tag of prefs) {
    const v = voices.find((x) => x.lang.replace("_", "-").toLowerCase() === tag.toLowerCase());
    if (v) return v;
  }
  return voices.find((x) => x.lang.toLowerCase().startsWith(lang));
}

/** True/false when the device voice list is known; null while voices are still loading. */
export function hasVoiceFor(lang: Lang): boolean | null {
  if (!nativeTtsAvailable()) return false;
  if (!window.speechSynthesis.getVoices().length) return null;
  return !!pickVoice(lang);
}

/** Splits long text into sentence chunks (Chrome stops very long utterances). */
export function chunkText(text: string, max = 200): string[] {
  const sentences = text.match(/[^.!?]+[.!?]*\s*/g) ?? [text];
  const out: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if ((cur + s).length > max && cur) {
      out.push(cur.trim());
      cur = "";
    }
    cur += s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** Speaks text with the device voice. Resolves when finished or aborted. */
export function speakNative(text: string, signal?: AbortSignal, lang: Lang = getLang()): Promise<void> {
  const synth = window.speechSynthesis;
  synth.cancel();
  const chunks = teamSpeechSegments(text, lang).flatMap((segment) => chunkText(segment.text).map((text) => ({ text, lang: segment.lang })));
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return resolve();
    let i = 0;
    const onAbort = () => {
      synth.cancel();
      resolve();
    };
    signal?.addEventListener("abort", onAbort, { once: true });
    const next = () => {
      if (signal?.aborted) return;
      if (i >= chunks.length) {
        signal?.removeEventListener("abort", onAbort);
        return resolve();
      }
      const chunk = chunks[i++];
      if (!chunk) return resolve();
      const voice = pickVoice(chunk.lang);
      const u = new SpeechSynthesisUtterance(chunk.text);
      u.lang = voice?.lang ?? langTag(chunk.lang);
      if (voice) u.voice = voice;
      u.rate = 0.95;
      u.onend = next;
      u.onerror = (e) => {
        if (e.error === "canceled" || e.error === "interrupted") return resolve();
        signal?.removeEventListener("abort", onAbort);
        reject(new Error("The device voice could not play this text."));
      };
      synth.speak(u);
    };
    next();
  });
}

export const pauseNative = () => window.speechSynthesis?.pause();
export const resumeNative = () => window.speechSynthesis?.resume();

/** Where to allow the microphone: browser settings on the website, iPhone Settings in the app. */
export const micBlockedText = () => (IS_IOS_APP ? storeCopy(getLang()).micBlocked : homeCopy(getLang()).sttBlocked);

/** Recognition problems, explained in the listener's language. */
const sttError = (code: string) => {
  const c = homeCopy(getLang());
  return ({ "not-allowed": micBlockedText(), "service-not-allowed": c.typeInstead, "no-speech": c.sttNoSpeech, "audio-capture": c.sttNoMic, network: c.sttNetwork } as Record<string, string>)[code] ?? c.sttFailed;
};

/** How long to wait before deciding the speaker has finished, or said nothing at all. */
export const AUTO_END = { afterWords: 1800, afterSentence: 1000, noSpeech: 8000, longest: 25000 };

/**
 * Starts device speech recognition. stop() resolves with the full transcript.
 * With `onAutoEnd`, it is called once when the speaker has finished, when nothing was heard,
 * or when recognition failed, so the caller never stays in a listening state.
 */
export function startNativeRecognition(opts: { onAutoEnd?: () => void } = {}): { stop: () => Promise<string>; abort: () => void } {
  const Ctor = recognitionCtor();
  if (!Ctor) throw new Error("Speech recognition is not available");
  const rec = new Ctor();
  rec.lang = langTag();
  rec.continuous = true;
  rec.interimResults = true;
  let parts: string[] = [];
  let interim = "";
  let ended = false;
  let stopping = false;
  let error: string | null = null;
  let errorCode = "";
  let done: (() => void) | null = null;
  let quiet: ReturnType<typeof setTimeout> | undefined;
  let fired = false;
  const autoEnd = () => {
    clearTimeout(quiet); clearTimeout(limit);
    if (fired || !opts.onAutoEnd) return;
    fired = true;
    opts.onAutoEnd();
  };
  const arm = (ms: number) => {
    if (!opts.onAutoEnd || fired) return;
    clearTimeout(quiet);
    quiet = setTimeout(autoEnd, ms);
  };
  const limit = opts.onAutoEnd ? setTimeout(autoEnd, AUTO_END.longest) : undefined;
  arm(AUTO_END.noSpeech);

  rec.onresult = (e) => {
    arm(e.results[e.results.length - 1]?.isFinal ? AUTO_END.afterSentence : AUTO_END.afterWords);
    interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r?.isFinal && r[0]) parts.push(r[0].transcript.trim());
      else if (r?.[0]) interim += ` ${r[0].transcript.trim()}`;
    }
  };
  rec.onerror = (e) => {
    if (e.error === "aborted") return;
    if (e.error === "no-speech" && !stopping) return; // keep listening (Android ends on silence)
    error = sttError(e.error);
    errorCode = e.error;
    stopping = true;
    autoEnd();
  };
  rec.onend = () => {
    ended = true;
    // Android Chrome ends after a pause; restart until the user presses stop.
    if (!stopping) {
      try {
        rec.start();
        ended = false;
        return;
      } catch {
        stopping = true;
        autoEnd();
      }
    }
    done?.();
  };
  rec.start();

  return {
    stop: () =>
      new Promise<string>((resolve, reject) => {
        const timeout = setTimeout(() => done?.(), 2000);
        done = () => {
          clearTimeout(timeout);
          const text = [...parts, interim].join(" ").trim();
          clearTimeout(quiet); clearTimeout(limit); fired = true;
          // The error's name is the recognition code, so callers can tell silence from a real failure.
          if (error && !text) reject(Object.assign(new Error(error), { name: errorCode }));
          else resolve(text);
        };
        if (ended || (stopping && error)) return done();
        stopping = true;
        try {
          rec.stop();
        } catch {
          done();
        }
      }),
    abort: () => {
      stopping = true;
      clearTimeout(quiet); clearTimeout(limit); fired = true;
      rec.abort();
    },
  };
}
