// Loads the iPhone components on demand. Each branch is removed from the website build.
import type { SpeechRecognitionPlugin } from "@capgo/capacitor-speech-recognition";

const unavailable = () => Promise.reject(new Error("Only available in the iPhone app"));

// Components are always wrapped in an object: they answer to every name, `then` included, so a bare one breaks `await`.
export const loadSpeech = (): Promise<{ plugin: SpeechRecognitionPlugin }> =>
  import.meta.env.MODE === "ios" ? import("@capgo/capacitor-speech-recognition").then((m) => ({ plugin: m.SpeechRecognition })) : unavailable();
export const loadGeolocation = () =>
  import.meta.env.MODE === "ios" ? import("@capacitor/geolocation").then((m) => ({ plugin: m.Geolocation })) : unavailable();
export const loadBrowser = () =>
  import.meta.env.MODE === "ios"
    ? Promise.all([import("@capacitor/browser"), import("@capacitor/app")]).then(([b, a]) => ({ browser: b.Browser, app: a.App }))
    : unavailable();
