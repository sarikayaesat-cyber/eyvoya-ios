import { describe, expect, it } from "vitest";
import { submissionSchema } from "@/lib/submission";

const valid = {
  name: "Test Cafe", address: "1 Hay Street, Perth", contact_email: "owner@example.com",
  cuisine: "Cafe", food_categories: "Breakfast", drinks: "", desserts: "",
};

describe("restaurant submission rules", () => {
  it("accepts a complete submission", () => {
    expect(submissionSchema.safeParse(valid).success).toBe(true);
  });
  it("requires a valid contact email", () => {
    expect(submissionSchema.safeParse({ ...valid, contact_email: "nope" }).success).toBe(false);
  });
  it("requires name, address, cuisine and food categories", () => {
    for (const k of ["name", "address", "cuisine", "food_categories"] as const)
      expect(submissionSchema.safeParse({ ...valid, [k]: "  " }).success).toBe(false);
  });
});
