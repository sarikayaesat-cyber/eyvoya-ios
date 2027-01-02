import { describe, expect, it } from "vitest";
import { feedbackSchema, feedbackStatusSchema, OWNER_CONTACT } from "@/lib/feedback";

const input = { id: "22222222-2222-4222-8222-222222222222", category: "feedback", message: "Please improve voice selection", language: "tr" };
describe("feedback validation", () => {
  it("accepts requests, suggestions, complaints and general feedback", () => {
    for (const category of ["request", "suggestion", "complaint", "feedback"]) expect(feedbackSchema.safeParse({ ...input, category }).success).toBe(true);
    expect(feedbackSchema.safeParse({ ...input, category: "admin" }).success).toBe(false);
  });
  it("rejects empty feedback and bounds message size", () => {
    expect(feedbackSchema.safeParse({ ...input, message: "   " }).success).toBe(false);
    expect(feedbackSchema.safeParse({ ...input, message: "a".repeat(2000) }).success).toBe(true);
    expect(feedbackSchema.safeParse({ ...input, message: "a".repeat(2001) }).success).toBe(false);
  });
  it("restricts tracking updates to the supported statuses", () => {
    for (const status of ["new", "in_progress", "resolved", "closed"]) expect(feedbackStatusSchema.safeParse({ id: input.id, status }).success).toBe(true);
    expect(feedbackStatusSchema.safeParse({ id: input.id, status: "deleted" }).success).toBe(false);
  });
  it("uses the provided owner email and callable international phone", () => {
    expect(OWNER_CONTACT.email).toBe("esat_sarikaya@hotmail.com");
    expect(OWNER_CONTACT.phoneHref).toBe("tel:+61411726247");
  });
});