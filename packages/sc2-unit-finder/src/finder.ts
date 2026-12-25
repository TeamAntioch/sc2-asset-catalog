// The Unit Finder (docs/adr/0001, 0002, 0008): the kit's finder over the units' cards, with their
// keyword search and tags. A caller narrows an ask, ranks it with the kit's jevRanker and JEV_WORDING,
// and keeps each unit once with `bestPerUnit`.

import path from "node:path";

import type { Embedder } from "@team-antioch/sc2-finder-kit/embedder.js";
import { type Finder, type NarrowOptions, openFinder, vectorCacheFile } from "@team-antioch/sc2-finder-kit/finder.js";
import { jevRankBudget } from "@team-antioch/sc2-finder-kit/jev-ranker.js";
import type { LanguageDetector } from "@team-antioch/sc2-finder-kit/language-detector.js";
import type { Translator } from "@team-antioch/sc2-finder-kit/translator.js";

import type { UnitCard } from "./cards.ts";
import { keywordSearch, tagMatches } from "./narrow.ts";
import { JEV_WORDING } from "./wording.ts";

/** How many looks an ask keeps for the ranker: more than the effects' 30, as several can be one unit's. */
export const UNIT_LIMIT = 40;

/** The units' vectors in their own file, so the finders that share the cache folder don't replace each other's. */
export const unitVectorCacheFile = (model: string, cacheDir?: string): string => {
  const file = vectorCacheFile(model, cacheDir);
  return path.join(path.dirname(file), `units-${path.basename(file)}`);
};

export type UnitFinderOptions = {
  readonly cards: readonly UnitCard[];
  readonly embedder: Embedder;
  /** Where the cards' vectors are kept between starts (see unitVectorCacheFile). */
  readonly cacheFile: string;
  /** Turns an ask in another language into English before it is searched; none by default. */
  readonly translator?: Translator;
  readonly languageDetector?: LanguageDetector;
};

export type UnitFinder = Finder<UnitCard, readonly UnitCard[]>;

export async function openUnitFinder({ cards, ...options }: UnitFinderOptions): Promise<UnitFinder> {
  const finder = await openFinder<UnitCard, readonly UnitCard[]>({
    ...options,
    load: async () => cards,
    cards: (sources) => sources,
    keyword: (sources, ask) => keywordSearch(sources, ask),
    tagMatches,
    // A unit's dependency is shown on its page, not weighed here.
    provides: () => false,
    rankBudget: jevRankBudget<UnitCard>(JEV_WORDING),
  });
  return {
    get cards() {
      return finder.cards;
    },
    get sources() {
      return finder.sources;
    },
    embeddedOnOpen: finder.embeddedOnOpen,
    reload: () => finder.reload(),
    close: () => finder.close(),
    narrow: (ask: string, narrowing: NarrowOptions = {}) => finder.narrow(ask, { limit: UNIT_LIMIT, ...narrowing }),
  };
}
