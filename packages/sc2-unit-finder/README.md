# @team-antioch/sc2-unit-finder

Ask for a StarCraft II unit in plain words ("a rusty scrap-built tank", "a small green pack animal", "a flying gold warship") and get the game's units that fit, best first, each once in the Skin or Form that fits best.

It searches the catalog's unit looks (`@team-antioch/sc2-asset-catalog`, `data/unit-looks.json`), written from frames of each unit filmed in the game. As the other finders do, it narrows an ask with a keyword search and the gte-small embeddings model, for Jev to grade from 0 (doesn't fit) to 3 (exactly this).

It has no page or command of its own: it is made for the [sc2-mapping-reference](https://github.com/TeamAntioch/sc2-mapping-reference) site's unit search. The game's facts (names, race, weapons, abilities, which unit a Form belongs to) aren't in the package: the catalog's `extract-units.js` reads them from SC2GameData, and the caller passes them in.

```js
import { extractUnitFacts, fetchUnitData } from "@team-antioch/sc2-asset-catalog/catalog/extract-units.js";
import { readUnitLooks } from "@team-antioch/sc2-asset-catalog/catalog/unit-looks.js";
import { localEmbedder } from "@team-antioch/sc2-finder-kit/embedder.js";
import { bestPerUnit, openUnitFinder, unitCards, unitVectorCacheFile } from "@team-antioch/sc2-unit-finder";

const embedder = await localEmbedder();
// By look key: "SiegeTank", "SiegeTank.SiegeTankJunker".
const facts = extractUnitFacts(await fetchUnitData(), readUnitLooks().keys());
const finder = await openUnitFinder({ cards: unitCards(facts), embedder, cacheFile: unitVectorCacheFile(embedder.model) });
const { candidates } = await finder.narrow("a rusty tank", { tags: [{ facet: "race", value: "terran", pinned: true }] });
console.log(bestPerUnit(candidates).map(({ card }) => card.id));
```

- **Tags.** `kind` (army, hero, structure) and `race` (terran, protoss, zerg, other), one or more comma apart, `body`, `color` and `facet`. Pinned tags filter, and combine; the rest raise matches.
- **Ranking.** Rank the candidates with the kit's `jevRanker` and `JEV_WORDING`, then call `bestPerUnit` on the ranked list, so each unit keeps the look that graded best.

Not affiliated with or endorsed by Blizzard Entertainment. MIT License.
