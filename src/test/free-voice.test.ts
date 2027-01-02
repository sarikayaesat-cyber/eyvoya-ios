import { describe, expect, it, beforeEach } from "vitest";
import { chooseEngine } from "@/lib/native-voice";
import { freeVoiceOnly, setFreeVoiceOnly } from "@/lib/sounds";
import { LIVE_LIMIT_MS, LIVE_WARNING_MS } from "@/lib/live-relay.server";

describe("free voice rules", () => {
  beforeEach(() => localStorage.clear());

  it("Free voice only is ON by default", () => {
    expect(freeVoiceOnly()).toBe(true);
  });

  it("never picks a paid engine while Free voice only is on", () => {
    expect(chooseEngine(false, true)).toBe("none");
    expect(chooseEngine(true, true)).toBe("native");
  });

  it("uses paid fallback only after the user turns Free voice only off", () => {
    setFreeVoiceOnly(false);
    expect(chooseEngine(false, freeVoiceOnly())).toBe("paid");
  });

  it("AI conversation ends at 5 minutes with a warning at 4:30", () => {
    expect(LIVE_LIMIT_MS).toBe(300_000);
    expect(LIVE_WARNING_MS).toBe(270_000);
  });
});
