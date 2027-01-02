import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { LogIn, Mic, PhoneOff, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLiveVoice, type LiveEvent } from "@/hooks/use-live-voice";
import { useAuth } from "@/lib/auth";
import { cues } from "@/lib/sounds";
import { t, useLang } from "@/lib/i18n";
import { VOICE_INTRO } from "@/lib/voice-intro";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useSpeaker } from "@/lib/use-voice";
import { IS_IOS_APP, serverUrl } from "@/lib/ios-app";
import { storeCopy } from "@/lib/store-copy";

const AI_CONSENT = "eyvoya-ai-consent";
/** Apple requires a clear yes before a voice goes to an outside AI service; asked once, in the iPhone app only. */
const needsConsent = () => {
  if (!IS_IOS_APP) return false;
  try { return localStorage.getItem(AI_CONSENT) !== "yes"; } catch { return true; }
};

/** Live two-way conversation with the EYVOYA assistant. */
export function VoiceAssistant({ onStart }: { onStart?: () => void }) {
  const [caption, setCaption] = useState("");
  const [announce, setAnnounce] = useState("");
  const hitLimit = useRef(false);
  const talkButton = useRef<HTMLButtonElement>(null);
  const lang = useLang();
  const { user } = useAuth();
  const [asking, setAsking] = useState(false);
  const reader = useSpeaker();
  const c = storeCopy(lang);
  const call = useLiveVoice({
    url: serverUrl(`/api/live?lang=${lang}`),
    onEvent: (e: LiveEvent) => {
      if (e.type === "app.time_warning") {
        setAnnounce(t("timeWarning"));
      } else if (e.type === "app.time_limit") {
        hitLimit.current = true;
        setAnnounce("Time limit reached. The 5-minute AI conversation has ended.");
      } else if (e.type === "app.connected") {
        hitLimit.current = false;
        setAnnounce("Conversation started. EYVOYA is listening. Speak naturally. Press End conversation to finish.");
      } else if (e.type === "session.output_transcript.delta" && typeof e["delta"] === "string") {
        setCaption((c) => (c + (e["delta"] as string)).slice(-400));
      } else if (e.type === "session.input_transcript.delta") {
        setCaption("");
      } else if (e.type === "app.closed") {
        if (!hitLimit.current) setAnnounce("Conversation ended.");
      }
    },
  });
  const active = call.status === "connecting" || call.status === "connected";

  const begin = () => {
    onStart?.();
    if (!needsConsent()) return start();
    setAsking(true);
    void reader.speak(`${c.aiTitle}. ${c.aiBody}`);
  };
  const answer = (yes: boolean) => {
    reader.stop();
    setAsking(false);
    if (!yes) { setAnnounce(c.aiDeclined); return; }
    try { localStorage.setItem(AI_CONSENT, "yes"); } catch { /* asked again next time */ }
    start();
  };
  const start = () => {
    setCaption("");
    setAnnounce("Connecting to EYVOYA…");
    void cues.recordStart();
    void call.start();
  };
  const stop = () => {
    void cues.recordStop();
    void call.stop();
  };

  return (
    <section aria-labelledby="talk-heading" className="mx-auto max-w-xl space-y-4 text-center">
      <h2 id="talk-heading" className="text-2xl font-bold text-convo">AI conversation (uses credits)</h2>
      <p className="text-muted-foreground">No account or sign-in needed. Press once and speak naturally. You can interrupt at any time. Each conversation ends automatically after 5 minutes.</p>
      {!active ? (
        <Button ref={talkButton} onClick={begin} className="h-28 w-full rounded-2xl bg-convo text-2xl font-bold text-primary-foreground hover:bg-convo/90" aria-describedby="talk-heading convo-desc">
          <Mic aria-hidden="true" className="size-10" /> Start conversation
        </Button>
      ) : (
        <Button ref={talkButton} onClick={stop} variant="destructive" className="h-28 w-full rounded-2xl text-2xl font-bold">
          <PhoneOff aria-hidden="true" className="size-10" />
          {call.status === "connecting" ? "Connecting… press to cancel" : "End conversation"}
        </Button>
      )}
      <p id="convo-desc" className="text-lg font-semibold">{VOICE_INTRO[lang].convoDesc}</p>
      {call.playbackBlocked && (
        <Button size="lg" onClick={call.resumePlayback} className="min-h-12 w-full">
          <Play aria-hidden="true" /> Tap to hear EYVOYA
        </Button>
      )}
      {active && (
        <Button size="lg" variant="outline" className="min-h-12 w-full border-2" aria-pressed={call.muted} onClick={() => call.setMuted(!call.muted)}>
          {call.muted ? "Unmute my microphone" : "Mute my microphone"}
        </Button>
      )}
      <p role="status" aria-live="polite" className="min-h-6 font-semibold">{call.error ?? announce}</p>
      {!user && call.error?.includes("without an account") && (
        <Button asChild size="lg" variant="outline" className="min-h-12 w-full border-2 text-lg">
          <Link to="/auth"><LogIn aria-hidden="true" /> Sign in to keep talking</Link>
        </Button>
      )}
      {user?.email && <p className="text-muted-foreground">Signed in as {user.email}</p>}
      {caption && <p className="rounded-xl border-2 p-3 text-left" aria-hidden="true">{caption}</p>}
      <AlertDialog open={asking} onOpenChange={(open) => { if (!open && asking) answer(false); }}>
        <AlertDialogContent className="max-h-[90dvh] overflow-y-auto" onCloseAutoFocus={(e) => { e.preventDefault(); talkButton.current?.focus(); }}>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl">{c.aiTitle}</AlertDialogTitle>
            <AlertDialogDescription className="text-lg text-foreground">{c.aiBody}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="min-h-12 text-lg" onClick={(e) => { e.preventDefault(); answer(false); }}>{c.notNow}</AlertDialogCancel>
            <AlertDialogAction className="h-auto min-h-12 whitespace-normal text-lg" onClick={(e) => { e.preventDefault(); answer(true); }}>{c.agree}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <audio ref={call.audioRef} className="sr-only" aria-hidden="true" />
    </section>
  );
}
