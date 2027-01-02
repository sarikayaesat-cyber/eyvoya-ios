import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { LANGS } from "@/lib/i18n";
import {
  PRIVACY_CONTACT_EMAIL,
  PRIVACY_COPYRIGHT,
  PRIVACY_COUNTRY,
  PRIVACY_DEVELOPER,
  PRIVACY_EFFECTIVE_DATE,
  PRIVACY_LABELS,
  PRIVACY_SECTIONS,
  privacySpeech,
} from "@/lib/privacy-content";

const policyText = () =>
  PRIVACY_SECTIONS.flatMap((s) => [
    s.title,
    ...(s.paragraphs ?? []),
    ...(s.bullets ?? []),
    ...(s.subsections ?? []).flatMap((x) => [x.title, ...(x.paragraphs ?? [])]),
  ]).join("\n");

describe("Privacy Policy", () => {
  it("is a public page reachable without signing in", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const match = router.matchRoutes("/privacy").at(-1);
    expect(match?.routeId).toBe("/privacy");
    // Not gated behind the authenticated layout.
    expect(match?.routeId).not.toContain("_authenticated");
  });

  it("has a footer label in every supported language", () => {
    for (const language of LANGS) {
      expect(PRIVACY_LABELS[language.code]?.trim().length).toBeGreaterThan(0);
    }
  });

  it("carries the owner's contact, developer and effective-date details", () => {
    const text = policyText();
    expect(PRIVACY_EFFECTIVE_DATE).toBe("29 December 2026");
    expect(PRIVACY_CONTACT_EMAIL).toBe("esat_sarikaya@hotmail.com");
    expect(text).toContain(PRIVACY_CONTACT_EMAIL);
    expect(text).toContain(PRIVACY_DEVELOPER);
    expect(text).toContain(PRIVACY_COUNTRY);
    expect(PRIVACY_COPYRIGHT).toBe("© 2026 EYVOYA. All rights reserved.");
  });

  it("names the owner as an individual developer and no company", () => {
    expect(PRIVACY_DEVELOPER).toBe("Esat Sarikaya");
    const text = policyText();
    expect(text).toContain("Developer: Esat Sarikaya");
    expect(text.toLowerCase()).not.toContain("photo studio");
    expect(text.toLowerCase()).not.toContain("pty ltd");
    expect(text.toLowerCase()).not.toContain("pty. ltd");
  });

  it("numbers every section from 1 to 12 without gaps", () => {
    expect(PRIVACY_SECTIONS.map((s) => s.title.match(/^(\d+)\./)?.[1])).toEqual([
      "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12",
    ]);
    expect(new Set(PRIVACY_SECTIONS.map((s) => s.id)).size).toBe(PRIVACY_SECTIONS.length);
  });

  it("discloses the visitor analytics tool honestly", () => {
    const analytics = PRIVACY_SECTIONS.find((s) => s.id === "information-we-may-collect")?.subsections?.find((s) => s.id === "website-analytics");
    const text = (analytics?.paragraphs ?? []).join("\n");
    expect(text).toContain("no cookies");
    expect(text).toContain("does not keep your IP address");
    expect(text).toContain("90 days");
    expect(text).toContain("https://lovable.dev/privacy");
  });

  it("explains voice processing and the Google Maps handoff", () => {
    const text = policyText();
    expect(text).toContain("Free voice only is on");
    expect(text).toContain("device's own built-in speech recognition");
    expect(text).toContain("passed to Google Maps");
  });

  it("reads the whole policy aloud, including the closing line", () => {
    const speech = privacySpeech();
    expect(speech).toContain("Privacy Policy");
    expect(speech).toContain("12. Contact Us");
    expect(speech).toContain(PRIVACY_CONTACT_EMAIL);
  });
});
