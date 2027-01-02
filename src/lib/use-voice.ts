import { useCallback, useRef, useState } from "react";
import { getLang, type Lang } from "./i18n";
import { homeCopy } from "./home-copy";
import { pauseSpeech, recordWav, resumeSpeech, streamSpeech, transcribeFile } from "./voice";
import {
  chooseEngine,
  isIOS,
  micBlockedText,
  nativeSttAvailable,
  nativeTtsAvailable,
  pauseNative,
  resumeNative,
  speakNative,
  startNativeRecognition,
} from "./native-voice";
import { cues, freeVoiceOnly } from "./sounds";

export const TYPE_INSTEAD = "Voice input isn't available in this browser. Please type instead.";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Speaks text aloud with Pause/Stop. Device voice first; paid voice only if Free voice only is off. */
export function useSpeaker() {
  const ctrl = useRef<AbortController | null>(null);
  const engine = useRef<"native" | "paid">("native");
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const pause = useCallback(() => {
    if (engine.current === "native") pauseNative();
    else void pauseSpeech();
    setPaused(true);
  }, []);
  const resume = useCallback(() => {
    if (engine.current === "native") resumeNative();
    else void resumeSpeech();
    setPaused(false);
  }, []);

  const stop = useCallback(() => {
    setPaused(false);
    ctrl.current?.abort();
    ctrl.current = null;
    setSpeaking(false);
  }, []);

  /** Resolves true when the text was spoken to the end (or could not be spoken), false when it was interrupted. */
  const speak = useCallback(
    async (text: string, lang?: Lang): Promise<boolean> => {
      stop();
      const c = new AbortController();
      ctrl.current = c;
      setError(null);
      const choice = chooseEngine(nativeTtsAvailable(), freeVoiceOnly());
      if (choice === "none") {
        setError(homeCopy(getLang()).noVoice);
        return true;
      }
      engine.current = choice;
      setSpeaking(true);
      try {
        await cues.listen();
        // Short gap so screen-reader announcements finish before EYVOYA speaks.
        await wait(400);
        if (c.signal.aborted) return false;
        if (choice === "native") await speakNative(text, c.signal, lang);
        else await streamSpeech(text, c.signal);
      } catch (e) {
        if (!c.signal.aborted) setError(e instanceof Error ? e.message : "Could not play audio");
      } finally {
        if (ctrl.current === c) {
          ctrl.current = null;
          setSpeaking(false);
          setPaused(false);
        }
      }
      return !c.signal.aborted;
    },
    [stop],
  );

  return { speak, stop, pause, resume, paused, speaking, error };
}

type Session = { stop: () => Promise<string>; abort: () => void; audio?: (() => Promise<Blob | null>) | undefined };

/** Records a short clip in parallel with native recognition so users can play it back. */
async function startPlaybackRecorder(): Promise<(() => Promise<Blob | null>) | undefined> {
  // iOS shares one microphone between recognition and recording; skip there.
  if (isIOS() || typeof MediaRecorder === "undefined") return undefined;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    mr.start();
    return () =>
      new Promise((resolve) => {
        mr.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          resolve(chunks.length ? new Blob(chunks, { type: mr.mimeType }) : null);
        };
        mr.stop();
      });
  } catch {
    return undefined;
  }
}

/**
 * Push to start, push again to stop; returns the transcript.
 * With `onAutoEnd`, the device voice also reports when the speaker has finished or said nothing,
 * so the caller can stop without a second press.
 */
export function useRecorder({ captureAudio = true, onAutoEnd }: { captureAudio?: boolean; onAutoEnd?: () => void } = {}) {
  const rec = useRef<Session | null>(null);
  const autoEnd = useRef(onAutoEnd);
  autoEnd.current = onAutoEnd;
  /** Why the last recording failed (permission, network, no microphone); null after silence or success. */
  const failure = useRef<string | null>(null);
  const [status, setStatus] = useState<"idle" | "recording" | "transcribing">("idle");
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  /** Returns false when voice input isn't possible (caller should offer typing). */
  const start = useCallback(async ({ quiet = false }: { quiet?: boolean } = {}): Promise<boolean> => {
    setError(null);
    failure.current = null;
    const choice = chooseEngine(nativeSttAvailable(), freeVoiceOnly());
    if (choice === "none") {
      if (!quiet) setError(homeCopy(getLang()).typeInstead);
      return false;
    }
    try {
      if (choice === "native") {
        const r = startNativeRecognition(autoEnd.current ? { onAutoEnd: () => autoEnd.current?.() } : {});
        rec.current = { stop: r.stop, abort: r.abort };
        // Start recognition inside the button gesture, before asynchronous sound/permission work.
        if (captureAudio) rec.current.audio = await startPlaybackRecorder();
      } else {
        const r = await recordWav();
        // Paid path (only when Free voice only is off): keep the WAV for playback.
        rec.current = {
          abort: () => void r.stop().catch(() => undefined),
          stop: async () => {
            const file = await r.stop();
            setAudioUrl(URL.createObjectURL(file));
            return transcribeFile(file);
          },
        };
      }
      setStatus("recording");
      void cues.recordStart();
      return true;
    } catch {
      if (!quiet) setError(micBlockedText());
      setStatus("idle");
      return false;
    }
  }, [captureAudio]);

  /** Stops listening and throws away what was heard. */
  const cancel = useCallback(() => {
    const r = rec.current;
    rec.current = null;
    failure.current = null;
    setError(null);
    setStatus("idle");
    try { r?.abort(); } catch { /* already stopped */ }
  }, []);

  const finish = useCallback(async (): Promise<string | null> => {
    if (!rec.current) return null;
    const r = rec.current;
    rec.current = null;
    setStatus("transcribing");
    try {
      const [text, blob] = await Promise.all([r.stop(), r.audio ? r.audio() : Promise.resolve(null)]);
      if (blob) setAudioUrl(URL.createObjectURL(blob));
      await cues.recordStop();
      if (!text) {
        setError(homeCopy(getLang()).notCaught);
        return null;
      }
      return text;
    } catch (e) {
      void cues.recordStop();
      const msg = e instanceof Error ? e.message : homeCopy(getLang()).sttFailed;
      setError(msg);
      if (!(e instanceof Error && e.name === "no-speech")) failure.current = msg;
      return null;
    } finally {
      setStatus("idle");
    }
  }, []);

  return { start, finish, cancel, failure, status, error, audioUrl, clearAudio: () => setAudioUrl(null) };
}
