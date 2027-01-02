import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { LANGS } from "@/lib/i18n";
import {
  DELETION_APP,
  DELETION_DEVELOPER,
  DELETION_EMAIL,
  DELETION_LABELS,
  DELETION_MAILTO,
  DELETION_PRIVACY_URL,
  DELETION_SECTIONS,
  DELETION_SUBJECT,
  deletionSpeech,
} from "@/lib/data-deletion-content";

const pageText = () =>
  DELETION_SECTIONS.flatMap((s) => [s.title, ...(s.paragraphs ?? []), ...(s.bullets ?? [])]).join("\n");

describe("Data Deletion Request", () => {
  it("is a public page reachable without signing in", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const match = router.matchRoutes("/data-deletion").at(-1);
    expect(match?.routeId).toBe("/data-deletion");
    // Not gated behind the authenticated layout.
    expect(match?.routeId).not.toContain("_authenticated");
  });

  it("has a footer label in every supported language", () => {
    for (const language of LANGS) {
      expect(DELETION_LABELS[language.code]?.trim().length).toBeGreaterThan(0);
    }
  });

  it("carries the owner's email, subject line and developer details", () => {
    const text = pageText();
    expect(DELETION_EMAIL).toBe("esat_sarikaya@hotmail.com");
    expect(DELETION_SUBJECT).toBe("EYVOYA Data Deletion Request");
    expect(DELETION_DEVELOPER).toBe("Esat Sarikaya");
    expect(DELETION_APP).toBe("EYVOYA");
    expect(text).toContain(DELETION_EMAIL);
    expect(text).toContain(DELETION_SUBJECT);
    expect(text).toContain("Developer: Esat Sarikaya");
    expect(text).toContain("App: EYVOYA");
  });

  it("links to the privacy policy at its public URL", () => {
    expect(DELETION_PRIVACY_URL).toBe("https://eyvoya.com/privacy");
    expect(pageText()).toContain(DELETION_PRIVACY_URL);
  });

  it("says no account or sign-in is needed and mentions legal retention", () => {
    const text = pageText();
    expect(text).toContain("You do not need to create an account or log in to submit a deletion request.");
    expect(text).toContain("subject to any legal obligations to retain certain information");
  });

  it("opens a pre-filled email with the required subject", () => {
    expect(DELETION_MAILTO).toBe(
      "mailto:esat_sarikaya@hotmail.com?subject=EYVOYA%20Data%20Deletion%20Request",
    );
  });

  it("names the owner as an individual developer and no company", () => {
    const text = pageText().toLowerCase();
    expect(text).not.toContain("photo studio");
    expect(text).not.toContain("pty ltd");
    expect(text).not.toContain("pty. ltd");
  });

  it("reads the whole page aloud, including the email and subject", () => {
    const speech = deletionSpeech();
    expect(speech).toContain("Data Deletion Request");
    expect(speech).toContain(DELETION_EMAIL);
    expect(speech).toContain(DELETION_SUBJECT);
    expect(speech).toContain(DELETION_PRIVACY_URL);
  });
});
