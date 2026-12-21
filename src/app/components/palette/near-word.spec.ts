import { describe, expect, it } from "vitest";
import { nearWord } from "./near-word";

describe("nearWord", () => {
  it("takes one slip in a word of four letters or more", () => {
    expect(nearWord("histroy", "history")).toBe(true); // two letters swapped
    expect(nearWord("enviroment", "edit environments")).toBe(true); // a letter dropped, and a prefix
    expect(nearWord("settigns", "open settings")).toBe(true);
    expect(nearWord("hisstory", "history")).toBe(true); // a letter added
    expect(nearWord("hostory", "history")).toBe(true); // a letter changed
  });

  it("takes no more than one, and none in a short word", () => {
    expect(nearWord("hstroy", "history")).toBe(false);
    expect(nearWord("env", "new")).toBe(false);
    expect(nearWord("cookies", "close tab")).toBe(false);
  });
});
