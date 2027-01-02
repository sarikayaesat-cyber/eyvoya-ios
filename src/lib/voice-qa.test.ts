import { describe, expect, it } from "vitest";
import { answerQuestion } from "./voice-qa";
const mk = (o: any) => ({ id: o.name, city: "Perth", address: "1 St", description: "", food_categories: "", drinks: "", desserts: "", hours: "", accessibility_notes: "", price_level: 2, reviews: [], reviewCount: 0, avgRating: null, ...o });
const data: any[] = [
  mk({ name: "Green Spoon Cafe", cuisine: "Vegetarian", desserts: "Vegan brownie", avgRating: 4.5, reviewCount: 1, reviews: [{ author_name: "Ann", rating: 5, body: "Lovely" }] }),
  mk({ name: "Sultan Grill", cuisine: "Turkish", food_categories: "kebab", avgRating: 3, reviewCount: 1, reviews: [{ author_name: "Bo", rating: 3, body: "Okay kebab" }] }),
];
describe("voice Q&A", () => {
  it("describes a named restaurant", () => expect(answerQuestion("Tell me about Green Spoon Cafe", data)!.matches[0]?.name).toBe("Green Spoon Cafe"));
  it("reads kebab feedback from approved reviews", () => expect(answerQuestion("Can you give me feedback about kebab restaurants?", data)!.speech).toContain("Okay kebab"));
  it("ranks best reviews", () => expect(answerQuestion("Which restaurants have the best customer reviews?", data)!.matches[0]?.name).toBe("Green Spoon Cafe"));
  it("lists dessert restaurants only", () => expect(answerQuestion("Which restaurants serve desserts?", data)!.matches.map((r) => r.name)).toEqual(["Green Spoon Cafe"]));
  it("says clearly when nothing matches", () => expect(answerQuestion("feedback about thai restaurants", data)!.speech).toContain("could not find"));
  it("leaves plain searches to normal search", () => expect(answerQuestion("Find me a kebab restaurant", data)).toBeNull());
});
