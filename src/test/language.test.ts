import { describe, expect, it } from "vitest";
import { detectLanguageRequest, localizeSearch, t } from "@/lib/i18n";
import { isCancelCommand, parseNavCommand } from "@/lib/navigation";

describe("voice language switching", () => {
  it("switches to Turkish when asked in English", () => {
    expect(detectLanguageRequest("Can you speak Turkish with me?")).toBe("tr");
  });
  it("switches back to English", () => {
    expect(detectLanguageRequest("Switch back to English")).toBe("en");
    expect(detectLanguageRequest("İngilizce konuş")).toBe("en");
  });
  it("understands requests in each language", () => {
    expect(detectLanguageRequest("Türkçe konuş")).toBe("tr");
    expect(detectLanguageRequest("Parle français")).toBe("fr");
    expect(detectLanguageRequest("Sprich Deutsch bitte")).toBe("de");
    expect(detectLanguageRequest("Habla español")).toBe("es");
    expect(detectLanguageRequest("Parla italiano")).toBe("it");
    expect(detectLanguageRequest("说中文")).toBe("zh");
    expect(detectLanguageRequest("हिंदी में बोलो")).toBe("hi");
    expect(detectLanguageRequest("Μίλα ελληνικά")).toBe("el");
    expect(detectLanguageRequest("تحدث بالعربية")).toBe("ar");
  });
  it("treats the native language name alone as a request", () => {
    expect(detectLanguageRequest("Türkçe")).toBe("tr");
    expect(detectLanguageRequest("Français")).toBe("fr");
  });
  it("keeps cuisine searches as searches", () => {
    expect(detectLanguageRequest("Turkish restaurants in Fremantle")).toBeNull();
    expect(detectLanguageRequest("Turkish")).toBeNull();
    expect(detectLanguageRequest("Italian food near me")).toBeNull();
  });
});

describe("multilingual search and navigation", () => {
  it("maps foreign search words to database words", () => {
    expect(localizeSearch("türk restoranı", "tr")).toContain("turkish");
    expect(localizeSearch("附近的咖啡", "zh")).toContain("coffee");
  });
  it("recognises walk and drive in other languages", () => {
    expect(parseNavCommand("yürüyerek gitmek istiyorum")?.mode).toBe("walking");
    expect(parseNavCommand("en voiture s'il vous plaît")?.mode).toBe("driving");
    expect(parseNavCommand("开车去")?.mode).toBe("driving");
    expect(parseNavCommand("Θέλω να πάω με τα πόδια")?.mode).toBe("walking");
  });
  it("recognises cancel in other languages", () => {
    expect(isCancelCommand("iptal")).toBe(true);
    expect(isCancelCommand("annuler")).toBe(true);
  });
  it("keeps the exact English review confirmation", () => {
    expect(t("submitted", {}, "en")).toBe("Thank you. Your review has been submitted and is awaiting approval.");
  });
});

import { detectLanguageChoice } from "@/lib/i18n";
describe("first-run voice language choice", () => {
  it("accepts a bare language name or a request", () => {
    expect(detectLanguageChoice("Turkish")).toBe("tr");
    expect(detectLanguageChoice("Speak Arabic")).toBe("ar");
    expect(detectLanguageChoice("Parle français")).toBe("fr");
    expect(detectLanguageChoice("Switch to English")).toBe("en");
    expect(detectLanguageChoice("hello there")).toBeNull();
  });
});
