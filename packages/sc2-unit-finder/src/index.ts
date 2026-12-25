// @team-antioch/sc2-unit-finder: ask for a StarCraft II unit in plain words and get the units that
// fit, each once in its best-fitting look (docs/adr/0008), from the catalog's unit looks and the
// game's facts the caller passes in.

export { bestPerUnit, cardTexts, unitCard, type UnitCard, unitCards } from "./cards.ts";
export { openUnitFinder, UNIT_LIMIT, type UnitFinder, type UnitFinderOptions, unitVectorCacheFile } from "./finder.ts";
export { askWords, FACETS, keywordSearch, tagMatches } from "./narrow.ts";
export { JEV_WORDING, LEVELS } from "./wording.ts";
