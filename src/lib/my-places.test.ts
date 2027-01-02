import { describe, expect, it } from "vitest";
import { mergeEntries, placesAction, pushRecent, RECENT_MAX, type Entry } from "@/lib/my-places";
import { favAction } from "@/lib/voice-extras";

describe("recently visited", () => {
  it("remembers only the last five places, newest first", () => {
    let list: Entry[] = [];
    ["a", "b", "c", "d", "e", "f", "g"].forEach((id, i) => { list = pushRecent(list, id, i + 1); });
    expect(RECENT_MAX).toBe(5);
    expect(list.map((e) => e.id)).toEqual(["g", "f", "e", "d", "c"]);
  });
  it("moves a reopened place to the front without duplicating it", () => {
    let list: Entry[] = [];
    ["a", "b", "c"].forEach((id, i) => { list = pushRecent(list, id, i + 1); });
    list = pushRecent(list, "a", 10);
    expect(list.map((e) => e.id)).toEqual(["a", "c", "b"]);
  });
});

describe("merging device and account places", () => {
  it("keeps every place from both sides", () => {
    const merged = mergeEntries([{ id: "a", at: 1 }, { id: "b", at: 5 }], [{ id: "a", at: 9 }, { id: "c", at: 2 }]);
    expect(merged.map((e) => e.id)).toEqual(["a", "b", "c"]);
  });
});

describe("My Places voice commands", () => {
  it("opens the saved lists", () => {
    expect(favAction("Open my favourites")).toBe("list");
    expect(placesAction("Open my want to go list")).toEqual({ list: "want", action: "list" });
    expect(placesAction("Show my recently visited places")).toEqual({ list: "recent", action: "list" });
    expect(placesAction("Open my places")).toEqual({ list: "all", action: "list" });
    expect(placesAction("Gitmek istediğim yerler")).toEqual({ list: "want", action: "list" });
  });
  it("adds and removes planned places", () => {
    expect(placesAction("Add Green Spoon Cafe to my want to go list")).toEqual({ list: "want", action: "add" });
    expect(placesAction("Remove Green Spoon Cafe from my want to go list")).toEqual({ list: "want", action: "remove" });
  });
  it("leaves ordinary searches alone", () => {
    expect(placesAction("I want to go to Esat Cafe")).toBeNull();
    expect(placesAction("Take me to Esat Cafe")).toBeNull();
    expect(placesAction("My favourite places")).toBeNull();
  });
});
