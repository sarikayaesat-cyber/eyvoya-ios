import { afterEach, describe, expect, it, vi } from "vitest";
import { AUTO_END, startNativeRecognition } from "@/lib/native-voice";

class Recognition {
  static instance: Recognition;
  lang = "";
  continuous = false;
  interimResults = false;
  onresult: ((event: { resultIndex: number; results: Array<Array<{ transcript: string }> & { isFinal: boolean }> }) => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  constructor() { Recognition.instance = this; }
  start() {}
  stop() { this.onend?.(); }
  abort() { this.onend?.(); }
}
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
const hear = (transcript: string, isFinal: boolean) => Recognition.instance.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript }], { isFinal })] });
describe("Press to Speak stops listening by itself", () => {
  it("ends shortly after the speaker stops, keeping the words", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("SpeechRecognition", Recognition);
    const ended = vi.fn();
    const session = startNativeRecognition({ onAutoEnd: ended });
    hear("kebab", false);
    vi.advanceTimersByTime(AUTO_END.afterWords - 100);
    hear("kebab shop", false);
    vi.advanceTimersByTime(AUTO_END.afterWords - 100);
    expect(ended).not.toHaveBeenCalled();
    vi.advanceTimersByTime(200);
    expect(ended).toHaveBeenCalledTimes(1);
    expect(await session.stop()).toBe("kebab shop");
  });
  it("gives up after silence instead of listening forever, and only once", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("SpeechRecognition", Recognition);
    const ended = vi.fn();
    const session = startNativeRecognition({ onAutoEnd: ended });
    // Android reports silence and ends; recognition restarts, but the wait for speech does not start again.
    Recognition.instance.onerror?.({ error: "no-speech" });
    Recognition.instance.onend?.();
    vi.advanceTimersByTime(AUTO_END.noSpeech + 10);
    expect(ended).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(AUTO_END.longest);
    expect(ended).toHaveBeenCalledTimes(1);
    expect(await session.stop()).toBe("");
  });
  it("reports a blocked microphone straight away rather than staying in the listening state", () => {
    vi.useFakeTimers();
    vi.stubGlobal("SpeechRecognition", Recognition);
    const ended = vi.fn();
    startNativeRecognition({ onAutoEnd: ended });
    Recognition.instance.onerror?.({ error: "not-allowed" });
    expect(ended).toHaveBeenCalledTimes(1);
  });
  it("does not end after Cancel", () => {
    vi.useFakeTimers();
    vi.stubGlobal("SpeechRecognition", Recognition);
    const ended = vi.fn();
    const session = startNativeRecognition({ onAutoEnd: ended });
    session.abort();
    vi.advanceTimersByTime(AUTO_END.longest);
    expect(ended).not.toHaveBeenCalled();
  });
});
describe("native press-to-talk lifecycle", () => {
  it("keeps words recognised just before stop even if the browser marks them interim", async () => {
    vi.stubGlobal("SpeechRecognition", Recognition);
    const session = startNativeRecognition();
    Recognition.instance.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: "find a kebab restaurant" }], { isFinal: false })] });
    expect(await session.stop()).toBe("find a kebab restaurant");
  });
  it("returns permission errors even when recognition ended before the stop press", async () => {
    vi.stubGlobal("SpeechRecognition", Recognition);
    const session = startNativeRecognition();
    Recognition.instance.onerror?.({ error: "not-allowed" });
    Recognition.instance.onend?.();
    await expect(session.stop()).rejects.toThrow("Microphone or speech permission was blocked");
  });
});