// The Unit Finder's side of the narrowing (docs/adr/0001, 0002): its keyword search and what its tags
// match. The kit merges the keyword matches with the nearest cards by embedding.
//
//   kind     one kind, or several comma apart (`army, hero`): the page's Kind chips pin it
//   race     one race, or several (`terran, zerg`): its Race chips pin it
//   body     the look's body, such as `walker`
//   color    one of the look's colours, such as `gold`
//   facet    one of the look's facets, such as `rusty`

import type { Tag } from "@team-antioch/sc2-finder-kit/card.js";

import type { UnitCard } from "./cards.ts";

/** Every facet a tag can name. */
export const FACETS = ["kind", "race", "body", "color", "facet"] as const;
export type Facet = (typeof FACETS)[number];

const facetOf = (text: string): Facet | undefined => {
  const name = text.toLowerCase().trim();
  return name === "colour" ? "color" : FACETS.find((facet) => facet === name);
};

/** Whether a tag matches a card, case aside. An unknown facet matches nothing. */
export function tagMatches({ look, facts }: UnitCard, tag: Tag): boolean {
  const wanted = new Set(tag.value.split(",").map((each) => each.trim().toLowerCase()));
  const has = { kind: [facts.kind], race: [facts.race], body: [look.body], color: look.colors, facet: look.facets };
  const facet = facetOf(tag.facet);
  return facet !== undefined && has[facet].some((value) => wanted.has(value.toLowerCase()));
}

/** Words of an ask that say nothing about a unit: left out of the keyword search, which matches any word. */
const STOP_WORDS = new Set(
  (
    "a an and any are as at be by can could for from has have i if in into is it its like look looks me my of on onto or out over " +
    "some something that the their them then there these they thing this to unit units up was we what when where which with would you your"
  ).split(" "),
);

/**
 * A word and its plural as one: "tanks" and "tank", "spikes" and "spike", "boxes" and "box", "bodies"
 * and "body". The last e always goes, as a plural doesn't say whether it is the word's own.
 */
function stem(word: string): string {
  if (word.length < 3) return word;
  const singular = word.length > 3 ? word.replace(/(?<![sui])s$/, "") : word;
  return singular.replace(/e$/, "").replace(/y$/, "i");
}
const tokens = (text: string): string[] => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const words = (...texts: readonly string[]): Set<string> => new Set(texts.flatMap(tokens).map(stem));

/** An id's words: `SiegeTankJunker` is siege, tank, junker. */
const idWords = (id: string): string => id.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2");

/** The keyword search's words for an ask, plurals aside. */
export const askWords = (ask: string): string[] => [...new Set(tokens(ask).filter((word) => !STOP_WORDS.has(word)).map(stem))];

/**
 * The cards an ask's words are found in, best first. Each word counts once, at its best place: the
 * names, race and kind; the look's body, facets and colours; what it suits and can do; then the look's
 * sentences. A card with more of the ask's words comes before one with fewer.
 */
export function keywordSearch(cards: Iterable<UnitCard>, ask: string): UnitCard[] {
  const wanted = askWords(ask);
  if (wanted.length === 0) return [];
  const scored = [...cards].map((card) => {
    const { look, facts } = card;
    const places: [number, Set<string>][] = [
      [4, words(facts.name, facts.skinName ?? "", idWords(card.form), idWords(card.skin ?? ""), facts.kind, facts.race)],
      [3, words(look.body, ...look.facets, ...look.colors)],
      [2, words(...look.suits, ...facts.abilities, ...facts.traits, facts.moves === "air" ? "air flying" : "")],
      [1, words(look.look, look.attack ?? "", look.death)],
    ];
    const worth = wanted.map((word) => places.find(([, has]) => has.has(word))?.[0] ?? 0);
    return { card, found: worth.filter(Boolean).length, score: worth.reduce((sum, each) => sum + each, 0) };
  });
  return scored
    .filter((entry) => entry.found > 0)
    .sort((a, b) => b.found - a.found || b.score - a.score || a.card.id.localeCompare(b.card.id))
    .map((entry) => entry.card);
}
