import { describe, expect, it } from "vitest";
import { VOICE_INTRO } from "@/lib/voice-intro";
import { LANGS } from "@/lib/i18n";

describe("voice options introduction", () => {
  it("has a complete, distinct translation for all ten languages", () => {
    expect(LANGS).toHaveLength(10);
    for (const { code } of LANGS) {
      const c = VOICE_INTRO[code];
      expect(c.parts).toHaveLength(4);
      c.parts.forEach((p) => expect(p.length).toBeGreaterThan(40));
      expect(c.pressDesc && c.convoDesc).toBeTruthy();
      if (code !== "en") expect(c.parts[1]).not.toBe(VOICE_INTRO.en.parts[1]);
    }
  });
  it("uses the exact English wording requested", () => {
    expect(VOICE_INTRO.en.pressDesc).toBe("Discover restaurants and get restaurant information using your voice.");
    expect(VOICE_INTRO.en.convoDesc).toBe("Talk with AI about a wide range of topics.");
  });
});
