import { describe, expect, it } from "vitest";
import { makeStatusCode } from "@/lib/review-code";

describe("review codes", () => {
  it("look like EW- plus six hex characters", () => {
    expect(makeStatusCode()).toMatch(/^EW-[0-9A-F]{6}$/);
  });
});
