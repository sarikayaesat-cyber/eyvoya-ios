import { describe, expect, it, vi } from "vitest";
import { LANGS, getLang } from "@/lib/i18n";
import { handleTeamQuestion, TEAM_COPY, TEAM_KNOWLEDGE, teamAnswer, teamSpeechSegments } from "@/lib/team";

describe("Verified team knowledge", () => {
  it("identifies Esat Sarıkaya as founder", () => {
    expect(teamAnswer("Who founded EYVOYA?", "en")).toBe(TEAM_COPY.en.vision);
    expect(teamAnswer("Who is Esat Sarikaya?", "en")).toBe(TEAM_COPY.en.vision);
  });
  it.each(["Faruk Uluer", "Tuğçe Genç", "Seçil Koşu"])("credits %s as a supporter without inventing a title", (name) => {
    expect(teamAnswer(`Who is ${name}?`, "en")).toBe(TEAM_COPY.en.person.replace("{name}", name));
  });
  it("credits Akira Agok for support and encouragement without inventing a testing role", () => {
    expect(teamAnswer("Who is Akira Agok?", "en")).toBe(TEAM_COPY.en.encouragement);
    expect(teamAnswer("Who is Akira Agok?", "en")).not.toContain("testing");
    expect(TEAM_COPY.en.encouragement).toContain("Akira Agok");
  });
  it("credits all supporters", () => {
    const answer = teamAnswer("Who helped test EYVOYA?", "en");
    expect(answer).toBe(TEAM_COPY.en.support);
    for (const name of ["Faruk Uluer", "Tuğçe Genç", "Seçil Koşu", "Akira Agok"]) expect(answer).toContain(name);
  });
  it.each([
    ["en", "Who founded EYVOYA?"], ["tr", "EYVOYA'i kim kurdu?"],
    ["ar", "من هو مؤسس EYVOYA؟"], ["fr", "Qui est le fondateur de EYVOYA ?"],
    ["de", "Wer ist der Gründer von EYVOYA?"], ["es", "¿Quién es el fundador de EYVOYA?"],
    ["it", "Chi è il fondatore di EYVOYA?"], ["zh", "谁是 EYVOYA 的创始人？"],
    ["hi", "EYVOYA के संस्थापक कौन हैं?"], ["el", "Ποιος είναι ο ιδρυτής του EYVOYA;"],
  ] as const)("answers a %s founder question in that language", (lang, query) => {
    expect(teamAnswer(query, lang)).toBe(TEAM_COPY[lang].vision);
  });
  it("does not intercept restaurant searches or ordinary review name mentions", () => {
    expect(teamAnswer("Find vegetarian restaurants", "en")).toBeNull();
    expect(teamAnswer("I ate with Faruk Uluer and enjoyed dinner", "en")).toBeNull();
    expect(teamAnswer("Who founded this restaurant?", "en")).toBeNull();
  });
  it("shares answers through the same free voice handler", () => {
    const speak = vi.fn(); const announce = vi.fn();
    expect(handleTeamQuestion("Who is Tuğçe Genç?", speak, announce)).toBe(true);
    expect(speak).toHaveBeenCalledWith(TEAM_COPY[getLang()].person.replace("{name}", "Tuğçe Genç"));
    expect(announce).toHaveBeenCalledWith(speak.mock.calls[0]?.[0]);
  });
  it("uses Turkish only for Turkish names and never changes language preference", () => {
    const selected = getLang();
    const segments = teamSpeechSegments("Thanks to Tuğçe Genç and Seçil Koşu.", "fr");
    expect(segments).toEqual([
      { text: "Thanks to ", lang: "fr" }, { text: "Tuğçe Genç", lang: "tr" },
      { text: " and ", lang: "fr" }, { text: "Seçil Koşu", lang: "tr" }, { text: ".", lang: "fr" },
    ]);
    expect(getLang()).toBe(selected);
    // Akira Agok is not a Turkish name, so it must keep the selected language's voice.
    expect(teamSpeechSegments("Thanks to Akira Agok.", "fr")).toEqual([{ text: "Thanks to Akira Agok.", lang: "fr" }]);
  });
  it("has complete localized knowledge and includes names in live AI knowledge", () => {
    for (const { code } of LANGS) {
      expect(TEAM_COPY[code].vision).toContain("Esat Sarıkaya");
      expect(TEAM_COPY[code].support).toContain("Tuğçe Genç");
      expect(TEAM_COPY[code].support).toContain("Akira Agok");
      expect(TEAM_COPY[code].encouragement).toContain("Akira Agok");
      expect(teamAnswer("Who is Akira Agok?", code)).toBe(TEAM_COPY[code].encouragement);
    }
    expect(TEAM_KNOWLEDGE).toContain("Seçil Koşu");
    expect(TEAM_KNOWLEDGE).toContain("Akira Agok");
  });
});