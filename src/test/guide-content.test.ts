import { describe, expect, it } from "vitest";
import { LANGS } from "@/lib/i18n";
import { GUIDES, guideSpeech } from "@/lib/guide-content";

describe("translated user guide", () => {
  it("has every language with the same structure as English", () => {
    const shape = (l: keyof typeof GUIDES) => GUIDES[l].sections.map((s) => s.blocks.map((b) => ("p" in b ? "p" : b.items.length)).join(","));
    for (const l of LANGS) expect(shape(l.code)).toEqual(shape("en"));
  });
  it("reads non-English guides without English sentences", () => {
    expect(guideSpeech(GUIDES.tr)).not.toContain("Discover restaurants in Australia");
    expect(guideSpeech(GUIDES.en)).toContain("Discover restaurants in Australia");
  });
});
