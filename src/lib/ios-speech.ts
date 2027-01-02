// Apple's speech recognition, shaped like the browser's own so every voice feature works unchanged in the iPhone app.
import type { PluginListenerHandle } from "@capacitor/core";
import type { SpeechRecognitionPlugin } from "@capgo/capacitor-speech-recognition";
import type { SpeechRecognitionLike } from "./native-voice";

/** Turns the component's error codes into the browser's, which already have wording in all ten languages. */
export function iosErrorCode(code: string): string {
  if (/PERMISSION/.test(code)) return "not-allowed";
  // Apple reports silence and its own cancellations as errors; listening simply continues or ends.
  if (/_(1110|203|209|216|301)$/.test(code)) return "no-speech";
  if (/NSURLERROR|RECOGNIZER_UNAVAILABLE/.test(code)) return "network";
  if (/AUDIO/.test(code)) return "audio-capture";
  return "failed";
}

const words = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean);
/** After a pause Apple may start a fresh transcript instead of extending the old one; the old words must be kept. */
export function startedAgain(before: string, now: string, gapMs: number): boolean {
  const a = words(before);
  const b = words(now);
  if (!a.length || !b.length || a[0] === b[0]) return false;
  return b.length * 2 <= a.length || gapMs > 1200;
}

type Result = { isFinal: boolean; 0: { transcript: string }; length: number };
const result = (transcript: string, isFinal: boolean): Result => ({ isFinal, 0: { transcript }, length: 1 });

/** Only one session can hold the microphone; the next one waits for the previous to let go. */
let previous: Promise<void> = Promise.resolve();

export function iosRecognition(load: () => Promise<{ plugin: SpeechRecognitionPlugin }>): new () => SpeechRecognitionLike {
  return class IosSpeechRecognition implements SpeechRecognitionLike {
    lang = "en-AU";
    continuous = true;
    interimResults = true;
    onresult: SpeechRecognitionLike["onresult"] = null;
    onerror: SpeechRecognitionLike["onerror"] = null;
    onend: SpeechRecognitionLike["onend"] = null;
    private wanted: "run" | "stop" | "abort" = "stop";
    private plugin: SpeechRecognitionPlugin | null = null;
    private finish: () => void = () => {};
    private text = "";
    private heardAt = 0;
    private startedAt = 0;
    private failed = false;

    start() {
      this.wanted = "run";
      this.text = "";
      this.failed = false;
      previous = previous.then(() => this.run());
    }
    stop() {
      this.wanted = "stop";
      this.end((plugin) => plugin.stop());
    }
    abort() {
      this.wanted = "abort";
      this.end((plugin) => plugin.forceStop());
    }

    private end(how: (plugin: SpeechRecognitionPlugin) => Promise<void>) {
      if (this.plugin) void how(this.plugin).catch(() => this.finish());
      // Never leave the next button press waiting if the phone does not report back.
      setTimeout(() => this.finish(), 3000);
    }
    private emit(results: Result[]) {
      if (this.wanted !== "abort" && results.length) this.onresult?.({ resultIndex: 0, results });
    }
    private heard(text: string) {
      if (!text.trim()) return;
      const now = Date.now();
      const kept = startedAgain(this.text, text, now - this.heardAt) ? [result(this.text, true)] : [];
      this.text = text;
      this.heardAt = now;
      this.emit([...kept, result(text, false)]);
    }
    private fail(code: string) {
      if (this.failed || this.wanted === "abort") return;
      // Silence reported at once is a fault, not silence; without this the phone would restart in a loop.
      const instant = code === "no-speech" && this.wanted === "run" && Date.now() - this.startedAt < 700;
      this.failed = true;
      this.onerror?.({ error: instant ? "failed" : code });
    }

    private async run() {
      const handles: PluginListenerHandle[] = [];
      const over = new Promise<void>((resolve) => { this.finish = resolve; });
      try {
        const { plugin } = await load();
        if (this.wanted === "run") {
          const { speechRecognition } = await plugin.requestPermissions();
          if (speechRecognition !== "granted") this.fail("not-allowed");
          else if (this.wanted === "run") {
            this.startedAt = Date.now();
            handles.push(
              await plugin.addListener("partialResults", (e) => this.heard(e.matches?.[0] ?? "")),
              await plugin.addListener("error", (e) => this.fail(iosErrorCode(e.code))),
              await plugin.addListener("listeningState", (e) => { if (e.state === "stopped" || e.status === "stopped") this.finish(); }),
            );
            this.plugin = plugin;
            await plugin.start({ language: this.lang, partialResults: true, maxResults: 1 });
            // Stopped while the microphone was still opening.
            if (this.wanted !== "run") this.end((p) => (this.wanted === "abort" ? p.forceStop() : p.stop()));
            await over;
          }
        }
      } catch {
        this.fail("failed");
      } finally {
        this.plugin = null;
        await Promise.all(handles.map((h) => h.remove().catch(() => undefined)));
        if (this.text) this.emit([result(this.text, true)]);
        this.text = "";
        this.onend?.();
      }
    }
  };
}
