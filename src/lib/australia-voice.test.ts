import { describe, expect, it } from "vitest";
import { parseAustralianQuery, parseLocationCommand } from "./australia";

describe("spoken suburb searches", () => {
  it("vegetarian cafes in Fremantle narrows to Fremantle cafes with the vegetarian term", () => {
    const f = parseAustralianQuery("Find vegetarian cafes in Fremantle");
    expect([f.category, f.suburb, f.city, f.terms]).toEqual(["cafes", "Fremantle", "Perth", ["vegetarian"]]);
  });
  it("cafes in Fremantle stays a cafe search, not a bare location change", () => {
    expect(parseLocationCommand("Show me cafes in Fremantle")).toBeNull();
  });
  it("tell me about Fremantle selects the Fremantle suburb", () => {
    expect(parseLocationCommand("Tell me about Fremantle")).toMatchObject({ kind: "place", suburb: "Fremantle" });
  });
});
