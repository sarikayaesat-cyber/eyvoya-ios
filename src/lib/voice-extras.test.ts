import { describe, expect, it } from "vitest";
import { closestName, extras, favAction, isNo, isYes } from "./voice-extras";
const rows = [{ name: "Esat restorant" }, { name: "Green Spoon Cafe" }];
describe("voice extras", () => {
  it("asks about a close but inexact name", () => expect(closestName("I want to go to Esat Cafe", rows)?.name).toBe("Esat restorant"));
  it("does not guess unrelated names", () => expect(closestName("pizza in Sydney", rows)).toBeNull());
  it("understands yes/no in English and Turkish", () => { expect(isYes("Evet")).toBe(true); expect(isNo("hayır")).toBe(true); expect(isYes("no")).toBe(false); });
  it("recognises favourite voice commands", () => {
    expect(favAction("Add this cafe to my favourites")).toBe("add");
    expect(favAction("Remove this restaurant from my favourites")).toBe("remove");
    expect(favAction("Tell me my favourite places")).toBe("list");
    expect(favAction("Show vegetarian cafes in Victoria Park")).toBeNull();
  });
  it("speaks simple example phrases when the microphone is pressed", () => {
    const en = extras("en").pressHint;
    const tr = extras("tr").pressHint;
    expect(en).toContain("My favourite places");
    expect(en).toContain("Esat Cafe");
    expect(en.trim().endsWith("Please speak now.")).toBe(true);
    expect(en).toContain("Find vegetarian cafes near me");
    expect(tr).toContain("Favori yerlerim");
    expect(tr).toContain("Esat Cafe");
    // Other languages hear the English examples, like the on-screen list.
    expect(extras("de").pressHint).toContain("Meine Lieblingsorte");
    // Keep it short so the microphone opens quickly after the prompt.
    expect(en).toContain("Find kebab restaurants nearby");
  });
  it("understands the phrases it suggests by voice", () => {
    expect(favAction("My favourite places")).toBe("list");
    expect(closestName("Go to Esat restorant", rows)?.name).toBe("Esat restorant");
  });
});
