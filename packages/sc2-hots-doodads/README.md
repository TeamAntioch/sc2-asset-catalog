# @team-antioch/sc2-hots-doodads

Heroes of the Storm's doodad models, described in words for StarCraft II map makers: what each one looks like.

`data/hots-doodad-looks.json` holds a look for each family of the `storm_doodad_*` models in Heroes of the Storm's data. A family is every model whose name is the same less its number (`_00`, `_01`), which the StarCraft II Editor would call one doodad's variations. A look has the same fields as the catalog's StarCraft II doodad descriptions (`@team-antioch/sc2-asset-catalog`), and a plain `name`, the `problems` with its pictures, and its `models`, each with its path and what sets it apart.

```js
import { readHotsDoodadLooks } from "@team-antioch/sc2-hots-doodads";

const looks = readHotsDoodadLooks(); // Map of family id -> look
for (const [id, look] of looks) if (look.role === "foliage" && look.biome.includes("jungle")) console.log(id, look.name, look.models.length);
```

- `readHotsDoodadLooks(file?)` reads the shipped file (or another), and `parseHotsDoodadLooks(text, shown)` checks a file's text.
- `HOTS_DOODAD_LOOKS_PATH` is the shipped file's path. The kinds, sizes, roles and description fields are re-exported from the catalog.

The gallery at <https://screference.antioch.games/hots-doodads> shows and searches them.

## How the looks were made

Each model was rendered from four sides with the WhiteoutFlakes model viewer, outside the game. Ground decals and skies, which that viewer can't draw, were pictured from their textures. The pictures went to an agent, about 25 families to an agent, with a fixed brief: write what you see, never the name of a hero, place or game, even where the file name has one. A family's `size` is worked out from its models' dimensions, next to a person.

None of these models has been placed in a StarCraft II map, so a look says how a model draws in the viewer. Models with nothing to see there, and no texture to show instead, are left out.

## What ships

Only our words, keyed by the family, with the models' paths. Nothing else read from the models and no pictures ship here.

Heroes of the Storm, StarCraft II and their assets are Blizzard Entertainment's. This project is not affiliated with or endorsed by Blizzard Entertainment. The code is under the MIT License (LICENSE). The looks in `data/` are under CC BY 4.0 (LICENSE-DATA): attribute as "HotS doodad looks from sc2-asset-catalog, CC BY 4.0".
