// Short audio cues for eyes-free use. Respects a user on/off preference.
import { useEffect, useState } from "react";

const KEY = "eyesway-sound-feedback";
const listeners = new Set<(on: boolean) => void>();

export function soundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(KEY) !== "off";
}

export function setSoundEnabled(on: boolean) {
  window.localStorage.setItem(KEY, on ? "on" : "off");
  listeners.forEach((l) => l(on));
}

export function useSoundEnabled() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(soundEnabled());
    listeners.add(setOn);
    return () => void listeners.delete(setOn);
  }, []);
  return [on, setSoundEnabled] as const;
}

// "Free voice only": ON by default. While on, no paid voice or transcription is ever called.
const FREE_KEY = "eyesway-free-voice-only";
const freeListeners = new Set<(on: boolean) => void>();

export function freeVoiceOnly(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(FREE_KEY) !== "off";
}

export function setFreeVoiceOnly(on: boolean) {
  window.localStorage.setItem(FREE_KEY, on ? "on" : "off");
  freeListeners.forEach((l) => l(on));
}

export function useFreeVoiceOnly() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(freeVoiceOnly());
    freeListeners.add(setOn);
    return () => void freeListeners.delete(setOn);
  }, []);
  return [on, setFreeVoiceOnly] as const;
}

type Tone = { freq: number; dur: number; gap?: number };

/** Plays tones in sequence; resolves when finished. Silent when disabled. */
async function play(tones: Tone[]) {
  if (!soundEnabled() || typeof window === "undefined") return;
  try {
    const ctx = new AudioContext();
    if (ctx.state === "suspended") await ctx.resume();
    let t = ctx.currentTime + 0.02;
    for (const { freq, dur, gap = 0.08 } of tones) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.35, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
      t += dur + gap;
    }
    await new Promise((r) => setTimeout(r, (t - ctx.currentTime) * 1000 + 30));
    await ctx.close();
  } catch {
    /* audio cues are optional */
  }
}

export const cues = {
  /** One short beep: before reading aloud. */
  listen: () => play([{ freq: 880, dur: 0.12 }]),
  /** Two short beeps: recording started. */
  recordStart: () => play([{ freq: 1000, dur: 0.1 }, { freq: 1000, dur: 0.1 }]),
  /** One lower, longer tone: recording stopped. */
  recordStop: () => play([{ freq: 440, dur: 0.3 }]),
  /** Rising three-note chime: review saved. */
  success: () => play([{ freq: 523, dur: 0.12, gap: 0.03 }, { freq: 659, dur: 0.12, gap: 0.03 }, { freq: 784, dur: 0.3 }]),
};
