import { describe, expect, it } from "vitest";
import { approvedReviews, reviewKind } from "@/lib/approval";

describe("approval visibility and review queues", () => {
  it("does not publish pending reviews", () => {
    expect(approvedReviews([{ status: "pending", id: 1 }])).toEqual([]);
  });
  it("does not publish rejected reviews", () => {
    expect(approvedReviews([{ status: "rejected", id: 2 }])).toEqual([]);
  });
  it("publishes approved reviews only", () => {
    expect(approvedReviews([{ status: "approved", id: 3 }, { status: "pending", id: 4 }])).toEqual([{ status: "approved", id: 3 }]);
  });
  it("puts dictated reviews in the voice queue", () => { expect(reviewKind(true)).toBe("voice"); });
  it("puts typed reviews in the written queue", () => { expect(reviewKind(false)).toBe("written"); });
});