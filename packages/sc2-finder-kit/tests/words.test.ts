// How the finders' keyword searches cut and match words (src/words.ts).
import { describe, expect, it } from "vitest";

import { idWords, stem, tokens, words, wordsToFind } from "../src/words.ts";

const NONE = new Set<string>();

/** Singular and plural pairs, by how the plural is made. */
const PAIRS: readonly (readonly [one: string, many: string])[] = [
  ["tank", "tanks"],
  ["spark", "sparks"],
  // The word's own e, which a plural's "es" hides.
  ["spike", "spikes"],
  ["vehicle", "vehicles"],
  ["mine", "mines"],
  ["eye", "eyes"],
  ["tree", "trees"],
  ["axe", "axes"],
  // An e the plural adds.
  ["box", "boxes"],
  ["torch", "torches"],
  ["glass", "glasses"],
  ["virus", "viruses"],
  ["hero", "heroes"],
  ["larva", "larvae"],
  // Either: the word's own e after a letter that a plural adds one to.
  ["base", "bases"],
  ["shoe", "shoes"],
  ["body", "bodies"],
  ["ray", "rays"],
  ["fly", "flies"],
  ["zombie", "zombies"],
  ["die", "dies"],
];

/** Different words that differ by a last e. */
const APART: readonly (readonly [string, string])[] = [
  ["run", "rune"],
  ["spin", "spine"],
  ["bar", "bare"],
  ["plan", "plane"],
  ["not", "note"],
  ["her", "here"],
];

describe("a word and its plural", () => {
  it.each(PAIRS)("%s and %s have one stem", (one, many) => {
    expect(stem(many)).toBe(stem(one));
  });

  it.each(PAIRS)("%s and %s each find a text with the other", (one, many) => {
    expect(words(`a ${many} here`)).toContain(wordsToFind(one, NONE)[0]);
    expect(words(`a ${one} here`)).toContain(wordsToFind(many, NONE)[0]);
  });

  it("keeps an s that isn't a plural's, and short words whole", () => {
    expect(stem("glass")).toBe("glass");
    expect(stem("virus")).toBe("virus");
    expect(stem("debris")).toBe("debris");
    expect(stem("gas")).toBe("gas");
    expect(stem("lg")).toBe("lg");
  });

  it.each(APART)("%s and %s stay apart, in the plural too", (one, other) => {
    expect(stem(other)).not.toBe(stem(one));
    expect(stem(`${other}s`)).not.toBe(stem(`${one}s`));
  });

  it("keeps a three-letter word's e, so \"one\" doesn't find every \"on\"", () => {
    expect(stem("one")).toBe("one");
    expect(stem("ones")).toBe("one");
    expect(words("a ring on the ground")).not.toContain(stem("one"));
  });
});

describe("a text's words", () => {
  it("are its letters and digits, lower case, in order", () => {
    expect(tokens("A Marine's blue-white arc, 2 cells!")).toEqual(["a", "marine", "s", "blue", "white", "arc", "2", "cells"]);
    expect(tokens(" -- ")).toEqual([]);
  });

  it("are gathered from every text, as stems", () => {
    expect(words("red spikes", "", "Spike")).toEqual(new Set(["red", "spike"]));
    expect(words()).toEqual(new Set());
  });

  it("are set apart in an id", () => {
    expect(idWords("SiegeTankJunker")).toBe("Siege Tank Junker");
    expect(idWords("EMPShockwave")).toBe("EMP Shockwave");
  });
});

describe("an ask's words", () => {
  it("leave out the stop words, and give a word and its plural once", () => {
    expect(wordsToFind("The tanks and THE other tank", new Set(["the", "and"]))).toEqual(["tank", "other"]);
    expect(wordsToFind("the", new Set(["the"]))).toEqual([]);
  });
});
