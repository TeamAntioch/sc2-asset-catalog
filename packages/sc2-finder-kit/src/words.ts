// The words the finders' keyword searches match by: how a text is cut into words, and a word and its
// plural made one. Each finder keeps its own stop words, and what a word is worth by where it is found.

/** A text's words, lower case, in order: its runs of letters and digits. */
export const tokens = (text: string): string[] => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

/**
 * A word and its plural as one: "tanks" and "tank", "spikes" and "spike", "boxes" and "box", "bodies"
 * and "body". A last e goes only where a plural may have added it (after s, x, z, ch, sh or o, and in
 * "larvae"), as "boxes" and "axes" don't say which: elsewhere it is the word's own, and without it
 * "rune" would find "runs" and "bar" would find "bare". Three-letter words keep theirs. What is left
 * is for matching other stems, not for showing.
 */
export function stem(word: string): string {
  if (word.length < 3) return word;
  const singular = word.length > 3 ? word.replace(/(?<![sui])s$/, "") : word;
  return singular.replace(/(?<=..(?:[sxzoa]|ch|sh))e$/, "").replace(/(?:(?<=..)ie|y)$/, "i");
}

/** The stems of every word in some texts. */
export const words = (...texts: readonly string[]): Set<string> => new Set(texts.flatMap(tokens).map(stem));

/** An id or a model's name with its words apart: `SiegeTankJunker` is `Siege Tank Junker`. */
export const idWords = (id: string): string => id.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2");

/** The stems of an ask's words, each once and in order, less a finder's stop words (whole words, lower case). */
export const wordsToFind = (ask: string, stopWords: ReadonlySet<string>): string[] => [...new Set(tokens(ask).filter((word) => !stopWords.has(word)).map(stem))];
