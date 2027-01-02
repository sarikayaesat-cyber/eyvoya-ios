import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Mic, Square, Volume2 } from "lucide-react";
import { useRecorder, useSpeaker } from "@/lib/use-voice";
import { nativeSttAvailable } from "@/lib/native-voice";
import { handleLanguageRequest } from "@/lib/language-switch";
import { LANGS, closeLanguagePicker, detectLanguageChoice, t, initLang, langInfo, setLang, useLang, useLangChosen, usePickerOpen, useT } from "@/lib/i18n";
import logo from "../assets/eyvoya-surfboard-logo.png.asset.json";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AuthProvider, useAuth } from "@/lib/auth";
import { syncPlaces } from "@/lib/my-places";
import { Button } from "@/components/ui/button";
import { ABOUT_LABELS } from "@/lib/about-content";
import { CONTACT_VOICE } from "@/lib/contact-voice";
import { PRIVACY_LABELS } from "@/lib/privacy-content";
import { DELETION_LABELS } from "@/lib/data-deletion-content";
import { SiteHeader } from "@/components/SiteHeader";
import { Toaster } from "@/components/ui/sonner";
import { IS_IOS_APP } from "@/lib/ios-app";
import { ScreenReaderFocus } from "@/components/ScreenReaderFocus";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-5xl font-bold">Page not found</h1>
        <p className="mt-4 text-muted-foreground">This page doesn't exist or has been moved.</p>
        <Button asChild className="mt-6">
          <Link to="/">Go to home</Link>
        </Button>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div role="alert" className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold">This page didn't load</h1>
        <p className="mt-2 text-muted-foreground">Something went wrong. Please try again.</p>
        <Button
          className="mt-6"
          onClick={() => {
            router.invalidate();
            reset();
          }}
        >
          Try again
        </Button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: IS_IOS_APP ? "width=device-width, initial-scale=1, viewport-fit=cover" : "width=device-width, initial-scale=1" },
      { title: "EYVOYA — Discover the World Through Sound" },
      { name: "description", content: "EYVOYA: discover the world through sound. Accessible, voice-first restaurant discovery for blind and visually impaired people." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#0097a7" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "EYVOYA" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/eyvoya-favicon.png", type: "image/png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/eyvoya-icon-192.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Keeps a signed-in visitor's favourites, planned and recent places with their account on every page. */
function PlacesSync() {
  const { user } = useAuth();
  useEffect(() => { void syncPlaces(user?.id ?? null); }, [user?.id]);
  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const lang = useLang();
  useEffect(() => initLang(), []);
  useEffect(() => {
    // Lets TalkBack/VoiceOver pronounce text in the chosen language; Arabic reads right to left.
    document.documentElement.lang = langInfo(lang).tag;
    document.documentElement.dir = langInfo(lang).dir;
  }, [lang]);
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <PlacesSync />
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="mx-auto max-w-4xl px-4 py-8 outline-none md:max-w-5xl md:px-8 lg:max-w-6xl">
          <Outlet />
        </main>
        <footer className="space-y-2 border-t border-border py-4 text-center text-sm text-muted-foreground">
          <img src={logo.url} alt="EYVOYA" width={1000} height={336} loading="lazy" className="mx-auto h-12 w-auto" />
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-4">
            <Link to="/about" className="inline-flex min-h-11 items-center underline">{ABOUT_LABELS[lang].title}</Link>
            <Link to="/contact" className="inline-flex min-h-11 items-center underline">{CONTACT_VOICE[lang].nav}</Link>
            <Link to="/privacy" className="inline-flex min-h-11 items-center underline">{PRIVACY_LABELS[lang]}</Link>
            <Link to="/data-deletion" className="inline-flex min-h-11 items-center underline">{DELETION_LABELS[lang]}</Link>
          </nav>
        </footer>
        <LanguagePicker />
        <ScreenReaderFocus />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

const PICKER_PROMPT =
  "Welcome to EYVOYA. Which language would you like to use? Press the Start listening button at the top of the screen, then say a language, for example: speak Turkish, or Türkçe. You can also swipe through the list of language buttons below and double tap one.";
const NO_MIC_HINT =
  "Voice input is not available in this browser. Swipe right with TalkBack or VoiceOver to move through the language buttons, then double tap to choose. Each button is named in its own language.";

/** First-run language screen: spoken prompt, voice choice, and large buttons as an alternative. */
function LanguagePicker() {
  const open = usePickerOpen();
  const chosen = useLangChosen();
  const lang = useLang();
  const tr = useT();
  const heading = useRef<HTMLHeadingElement>(null);
  const speaker = useSpeaker();
  const recorder = useRecorder();
  const [status, setStatus] = useState("");
  const [micOk, setMicOk] = useState(true);
  useEffect(() => {
    if (!open) return;
    heading.current?.focus();
    setMicOk(nativeSttAvailable());
    // Try to speak right away; if the browser blocks audio until a tap, the Start listening button is first on screen.
    void speaker.speak(PICKER_PROMPT);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const choose = (code: (typeof LANGS)[number]["code"]) => {
    (window as { __eyvoyaJustChose?: boolean }).__eyvoyaJustChose = true;
    setLang(code);
    void speaker.speak(t("switched"));
  };

  const listen = async () => {
    if (recorder.status === "recording") {
      setStatus("Stopped listening. Checking your language…");
      let text = "";
      try {
        text = (await recorder.finish()) ?? "";
      } catch {
        /* error shown via recorder.error */
      }
      if (!text) return;
      if (handleLanguageRequest(text, speaker.speak, setStatus)) return;
      const code = detectLanguageChoice(text);
      if (code) return choose(code);
      const msg = `I heard: ${text}. I didn't recognise a language. Press Start listening and say, for example, speak French, or choose a button below.`;
      setStatus(msg);
      void speaker.speak(msg);
    } else {
      speaker.stop();
      if (!(await recorder.start())) {
        setMicOk(false);
        setStatus(NO_MIC_HINT);
        void speaker.speak(NO_MIC_HINT);
        return;
      }
      setStatus("Listening. Say your language, then press the button again to stop.");
    }
  };

  if (!open) return null;
  const recording = recorder.status === "recording";
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="lang-title" aria-describedby="lang-help" className="safe-screen fixed inset-0 z-50 overflow-y-auto bg-background">
      <div className="mx-auto max-w-xl space-y-4 py-6">
        <h2 id="lang-title" ref={heading} tabIndex={-1} className="text-center text-3xl font-bold outline-none">
          {tr("chooseLanguage")}
          {lang !== "en" && <span lang="en" className="block text-xl font-semibold text-muted-foreground">Choose your language</span>}
        </h2>
        <p id="lang-help" lang="en" className="text-center text-lg">
          {micOk ? "Press Start listening and say your language, for example \u201cspeak Turkish\u201d or \u201cTürkçe\u201d. Or choose a button below." : NO_MIC_HINT}
        </p>
        {micOk && (
          <Button
            variant="voice"
            size="xl"
            className="h-auto min-h-20 w-full whitespace-normal py-4 text-xl"
            aria-pressed={recording}
            disabled={recorder.status === "transcribing"}
            onClick={() => void listen()}
          >
            {recording ? <Square aria-hidden="true" /> : <Mic aria-hidden="true" />}
            <span lang="en">{recording ? "Stop listening and choose" : recorder.status === "transcribing" ? "Understanding…" : "Start listening: say your language"}</span>
          </Button>
        )}
        <Button variant="outline" size="lg" className="min-h-12 w-full border-2" onClick={() => void speaker.speak(micOk ? PICKER_PROMPT : NO_MIC_HINT)}>
          <Volume2 aria-hidden="true" /> <span lang="en">Hear instructions again</span>
        </Button>
        <p role="status" aria-live="polite" className="min-h-7 text-center font-semibold">{recorder.error ?? status}</p>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label="Languages">
          {LANGS.map((l) => (
            <li key={l.code}>
              <Button
                size="xl"
                variant={l.code === lang ? "default" : "outline"}
                className="h-auto min-h-16 w-full flex-col border-2 py-3 text-2xl"
                aria-current={l.code === lang ? "true" : undefined}
                onClick={() => choose(l.code)}
              >
                <span lang={l.tag} dir={l.dir}>{l.native}</span>
                {l.code !== "en" && <span lang="en" className="text-base font-normal">{l.name}</span>}
              </Button>
            </li>
          ))}
        </ul>
        {chosen && (
          <Button variant="ghost" size="lg" className="w-full underline" onClick={() => { speaker.stop(); closeLanguagePicker(); }}>
            Close
          </Button>
        )}
      </div>
    </div>
  );
}
