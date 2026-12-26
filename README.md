# sc2-asset-catalog

Find StarCraft II doodads, music and cinematic sets by asking for them in plain words.

The **Doodad Finder** is a small local web page for StarCraft II mappers. Type what you need ("a heavy press head over a conveyor", "snowy pine trees", "road barricade") and cards of matching doodads appear as you type, each with its gallery picture, its id, what it looks like and which dependency your map needs for it. Tick the ones you like, then copy their ids into the Editor.

It's built on **sc2-asset-catalog**, a catalog of more than 2,400 doodads described in words: what each one looks like, its kind, size, role, setting and biome, and what mappers have used it as (its **Doodad Uses**).

This project is not affiliated with or endorsed by Blizzard Entertainment. StarCraft II and its assets are Blizzard's. No game data ships here: on its first start the Finder builds the game's own fields into your cache folder from [SC2Mapster's SC2GameData](https://github.com/SC2Mapster/SC2GameData), and cards link pictures from the [sc2-mapping-reference](https://github.com/TeamAntioch/sc2-mapping-reference) gallery by URL.

Nine npm packages:

| Package | What it is |
| --- | --- |
| [`@team-antioch/sc2-doodad-finder`](packages/sc2-doodad-finder) | The Finder: the page, the doodad cards and the `sc2-doodad-finder` command. |
| [`@team-antioch/sc2-music-finder`](packages/sc2-music-finder) | The Music Finder: ask for music in plain words and read each track's listening notes, filter by energy, tension, length and the dependency your map has, and play it from your own extracted audio. The `sc2-music-finder` command. |
| [`@team-antioch/sc2-set-finder`](packages/sc2-set-finder) | The Set Finder: ask for a place to film a cutscene in and see Blizzard's campaign cutscene sets that fit, with pictures of each and the Cutscene Editor file it is in. The `sc2-set-finder` command. |
| [`@team-antioch/sc2-effect-finder`](packages/sc2-effect-finder) | The Effect Finder: ask for an effect model in plain words ("a purple psionic blast", "burning ground") and get the game's effects that fit, from the effect looks, ranked by Jev. No page yet; sc2-mapping-reference's effect search is built on it. |
| [`@team-antioch/sc2-unit-finder`](packages/sc2-unit-finder) | The Unit Finder: ask for a unit in plain words ("a rusty scrap-built tank", "a flying gold warship") and get the game's units that fit, each once in its best-fitting Skin, from the unit looks, ranked by Jev. No page yet; it is made for sc2-mapping-reference's unit search. |
| [`@team-antioch/sc2-finder-kit`](packages/sc2-finder-kit) | What finders share: the local server, the embeddings model and its cache, the Jev ranker with its key and spend cap, the tray and the test-ask cases. The Doodad Finder is built on it; so can another finder be. |
| [`@team-antioch/sc2-asset-catalog`](packages/sc2-asset-catalog) | The library: the descriptions and Doodad Uses, the keyword search, the cliff set and terrain texture descriptions and their search, what every decal variation shows, what every effect model looks like, and the extractors (`sc2-asset-catalog extract`, `extract-cliffs`, `extract-textures`). |
| [`@team-antioch/sc2-hots-effects`](packages/sc2-hots-effects) | Heroes of the Storm's effect models described in words: what each default skin's effect looks like, filmed in StarCraft II, keyed by the model's path, in the same shape as the catalog's effect looks. Data and a loader; no finder uses it yet. |
| [`@team-antioch/sc2-hots-doodads`](packages/sc2-hots-doodads) | Heroes of the Storm's doodad models described in words, by family (one doodad's variations), from renders of each model, in the catalog's doodad description fields with a name, caveats and each variation's note. Data and a loader. |

## Install and start

You need [Node.js](https://nodejs.org/) 22.18 or later, on Windows, macOS or Linux. No StarCraft II install is needed.

On Windows, you also need the [Microsoft Visual C++ Redistributable](https://learn.microsoft.com/cpp/windows/latest-supported-vc-redist) for the embeddings model. Many machines already have it; a fresh Windows doesn't, and Node doesn't install it. Without it the Finder stops on its first start and says where to get it. You can also install it with `winget install Microsoft.VCRedist.2015+.x64`, or `.arm64` if your Node is the ARM64 build (`node -p process.arch` says which).

Start it without installing anything:

```sh
npx @team-antioch/sc2-doodad-finder --open
```

Or install it once and start it by name:

```sh
npm install -g @team-antioch/sc2-doodad-finder
sc2-doodad-finder --open
```

The page is at `http://127.0.0.1:4634/`. The Finder listens on your own machine only. Ctrl-C stops it. To have Jev rank the cards, run `npx @team-antioch/sc2-doodad-finder login` once ([Ranking with Jev](#ranking-with-jev)).

The first start takes a minute or so. It downloads the game's doodad data from SC2GameData (about 22 MB, read and then thrown away) and builds the catalog's names, packages, categories and gallery picture names into your cache folder. It also downloads the embeddings model (gte-small, about 34 MB) and embeds every card. Later starts take a few seconds and need no connection, except to Jev and for the pictures.

On Windows, PowerShell's default policy refuses to run `npx`, so type `npx.cmd` instead, as in `npx.cmd @team-antioch/sc2-doodad-finder --open`. It works in PowerShell and cmd.exe alike, and the Finder's own hints say `npx.cmd` there. After installing Node, open a new terminal so it finds `npx.cmd`. When you stop it with Ctrl-C, Windows asks "Terminate batch job (Y/N)?" after the Finder has stopped; answer Y.

Some npm versions warn that install scripts were blocked (for `onnxruntime-node`, `protobufjs` and others). You can ignore it: the Finder doesn't need those scripts, and it starts and searches with them blocked.

Options:

- `--port <n>`: another port (`0` for any free one).
- `--budget <dollars>`: the session's spend cap on Jev, $1.00 by default (see [Jev](#ranking-with-jev)).
- `--tick-log <folder>`: logs every tick to `<folder>/ticks.jsonl` (see [Tests](#tests-and-the-test-asks)).
- `--open`: opens the page in your browser.

`npx @team-antioch/sc2-doodad-finder extract` (`sc2-doodad-finder extract` where it is installed) builds the catalog's extracted fields again, for instance after a game patch, and starts nothing. It is the catalog's own `sc2-asset-catalog extract`.

The extraction lists the gallery's pictures from sc2-mapping-reference's media list (`https://screference.antioch.games/media/manifest.json`), one request with no rate limit, and links each picture under `https://screference.antioch.games/media/`.

### The cache folder

The extracted fields, the model's weights, the card vectors, Jev's payload logs and the page's settings go in your platform's cache folder:

| Platform | Folder |
| --- | --- |
| Windows | `%LOCALAPPDATA%\sc2-asset-catalog\` |
| macOS | `~/Library/Caches/sc2-asset-catalog/` |
| Linux and others | `$XDG_CACHE_HOME/sc2-asset-catalog/`, else `~/.cache/sc2-asset-catalog/` |

`SC2_ASSET_CATALOG_CACHE` puts it somewhere else, and `SC2_ASSET_CATALOG_MODEL_CACHE` moves only the model's weights. Everything in the folder is a copy of something else, so it's safe to delete. The next start builds it again.

## Using the page

1. **Ask.** Type what you're looking for. Cards come from the narrowing as you type. On Enter, or after the pause set on the page, Jev puts them in order.
2. **Tick** a card to put it in the tray. The facets of the tray's cards become tags. Pin a tag to keep only cards that have it, or drop it.
3. **Copy.** Each card in the tray has **Copy**, for its id and the dependency it needs, such as `FoundryStamperHead (needs Void (Campaign))`. The tray's **Copy all** gives every id, one a line, then each dependency your map needs, once. If the browser won't copy, the page shows the text selected so you can copy it by hand.

A card's badge says which map dependency brings the doodad in. Doodads from the base mods need nothing beyond the default `Void (Mod)`. Campaign doodads need `Void (Campaign)` or `Void Story (Campaign)`, added in the Editor under File, Dependencies.

## Ranking with Jev

The Finder narrows each ask on your machine, with a keyword search and the local embeddings model, to about 200 candidates. Then Jev, [TypeSafe AI](https://typesafe.ai)'s System One model, grades each candidate against your ask: from "doesn't fit" to "reads as exactly this". Jev is optional. Without it the cards come in the narrowing's order, which is often good enough.

**Getting a key.** Jev needs a TypeSafe API key. Get one from [TypeSafe AI](https://typesafe.ai) ([docs](https://docs.typesafe.ai/)).

**Saving it.** Run:

```sh
npx @team-antioch/sc2-doodad-finder login
```

Paste the key and press Enter. Nothing shows as you paste. `login` checks the key with TypeSafe by listing your account's models, which asks Jev nothing and uses no tokens, then saves it and says whether TypeSafe accepted it. If TypeSafe refuses the key, nothing is saved. If TypeSafe can't be reached, the key is saved unchecked. From then on the Finder ranks with Jev each time it starts. Only the Finder's process reads the key, and the page never sees it.

The key is kept in `typesafe-key` in your config folder (on macOS and Linux, a file only you can read):

- Windows: `%APPDATA%\sc2-asset-catalog\`
- macOS and Linux: `$XDG_CONFIG_HOME/sc2-asset-catalog/`, else `~/.config/sc2-asset-catalog/`

`SC2_ASSET_CATALOG_CONFIG` puts the folder somewhere else. `npx @team-antioch/sc2-doodad-finder logout` deletes the key file.

**Or set `TYPESAFE_API_KEY`**, for CI or if you'd rather keep keys in your shell. The variable wins over the saved key while it is set.

```powershell
$env:TYPESAFE_API_KEY = "your-key"
```

```sh
export TYPESAFE_API_KEY="your-key"
```

**What each ask sends.** Each ranked ask sends Jev the ask, the tags you've picked and the narrowed cards' text: each doodad's name, id words, look, facets and Doodad Uses. It sends no pictures and no files. Every call's exact payload and answer is logged in the cache folder's `ranker-payloads/`, so you can see what was sent.

**What it costs.** Jev charges for input tokens only, at $0.042 per million. A ranked ask of about 200 cards is about 30,000 tokens, measured at about $0.0013 an ask, so $1.00 covers roughly 750 asks. The page shows the estimated spend this session.

**The spend cap.** Once the session's estimated spend reaches the cap ($1.00 by default), the Finder stops calling Jev, shows the narrowing's order and says why on the page. A call already sent may take the spend a little past the cap. Set another cap with `--budget`, such as `--budget 0.25`, or start the Finder again for a new session.

**Running with no key.** With no key saved and `TYPESAFE_API_KEY` unset, the page says Jev is off and why, and every ask is narrowed only. Nothing is sent anywhere except the picture requests to GitHub.

## Optional: rendered sheets (macOS)

Cards show the gallery's picture of each doodad, from one angle. On a Mac with StarCraft II installed you can render your own pictures instead: each doodad from four sides, as a 2×2 reference sheet. Cards then show the sheet. Renders and sheets are pictures of Blizzard's assets, so they stay in your cache folder and are never shared.

This step is optional, and only tried on macOS. It needs:

- An Apple silicon Mac.
- StarCraft II installed. It is looked for in `/Applications/StarCraft II`; name another folder with `--sc2 <folder>` or `SC2_ASSET_CATALOG_SC2_PATH`.
- Xcode, from the App Store. Command Line Tools alone aren't enough.
- [Homebrew](https://brew.sh), and ImageMagick (`brew install imagemagick`), whose `montage` builds the sheets.

First build the renderer, once:

```sh
npx @team-antioch/sc2-asset-catalog setup-renderer
```

It checks for the above and says what's missing and how to get it. Then it builds the [WhiteoutFlakes](https://github.com/FernandoS27/WhiteoutFlakes) model viewer from source into the cache folder's `whiteoutflakes/`, installing cmake, ninja, vulkan-loader and molten-vk with Homebrew. It records the viewer's path in your config folder (`renderer.json`, beside the Jev key). The build took about 3 minutes on an M1 Max, plus the downloads. Running it again skips the steps already done, and rebuilds a viewer that lacks the build script's patch (0.8.0 and earlier: dark shadows came out as black and coloured blotches). `render` then draws your doodads again by itself.

Then render, for every doodad or only the ids you name:

```sh
npx @team-antioch/sc2-asset-catalog render [doodad ids…] [--jobs 4] [--force]
```

The viewer reads each model straight from the game's storage. A full render of about 2,600 doodads takes roughly half an hour with 4 jobs on an M1 Max. Some doodads always fail, such as decals that draw nothing on a turntable and helpers with no model. Renders go in the cache folder's `thumbnails/doodads/` and sheets in `catalog-sheets/doodads/`. A doodad already drawn by the same viewer build is skipped, a failed one is tried again next time, and one whose renders you deleted is drawn again (a deleted sheet is built again from its renders). Two `render` runs can share a cache folder at once: each viewer run gets a home of its own for its caches, and the record of what was drawn keeps both runs' results. Give them different doodads, or both draw the ones they share. The viewer sometimes writes a garbled frame, or a white or black background. Each frame is checked, a garbled model is rendered again (up to 3 times), and the background is keyed out. `--viewer <WhiteoutFlakes.app>` or `SC2_ASSET_CATALOG_VIEWER` runs a viewer other than the one setup built.

**Other renderers.** `--renderer <module>` draws with a JavaScript module instead. Its default export draws one model:

```js
// my-renderer.mjs
export default {
  // Draw `model` (a game storage path such as Assets/Doodads/Rock/Rock.m3) from four turntable
  // angles, pitched down, as transparent size×size PNGs at outputPaths, in angle order.
  async render({ model, outputPaths, size }) { /* run your viewer here */ },
  // Optional: what makes your output what it is, so a change renders everything again.
  async key() { return "my-viewer-1"; },
  // Optional: whether an error means the game has no such model file.
  isNotFound: (error) => /not found/i.test(String(error)),
};
```

## The Music Finder

The **Music Finder** does the same for the game's music. Type what a scene needs ("a low, uneasy bed under dialogue", "a sharp string slide into a hit") and cards of tracks appear: each says what it sounds like, how long it is, which dependency your map needs to play it and where Blizzard used it. Filter by energy, tension, valence, length, kind and faction. Give it a folder of the game's music files, extracted from your own install, and every card plays, from any section or an in-point you set; the tray copies the id, the in-point and the dependency.

```sh
npx @team-antioch/sc2-music-finder --audio <your Audio folder> --open
```

It narrows and ranks as the Doodad Finder does (keyword search plus a local embeddings model, then Jev if you have a key), over the tracks' **listening notes**: what Gemini heard in each file, with no file name or context, and our measurements of it. The notes are a model's hearing, a good first draft and sometimes wrong. `--audio` is optional: without it you can still search and read the notes.

The notes (`packages/sc2-asset-catalog/data/music-notes.json`) are all that ships of the music. The game's ids, files, dependencies and uses in Blizzard's scripts are extracted on your machine from a mirror of its data (about 170 MB, read and thrown away) on the first start, and no audio ships. How to get the music files out of your install on macOS and Windows, the options and what a card shows: the [Music Finder's README](packages/sc2-music-finder/README.md). Notes for tracks a patch adds, made from your own copy of the audio: [`scripts/music-notes/`](scripts/music-notes).

## The Set Finder

The **Set Finder** does the same for the cinematic sets: the pre-built locations Blizzard's campaign cutscenes are filmed in, such as a ship's bridge, a throne room or an asteroid field. Type where your scene is ("the bridge of a small starship", "a hall of sleeping warriors in stasis pods") and cards of sets appear, each with pictures of the set, what it looks like and could stand in for, its size and camera count and the Cutscene Editor file it is in. A set's own page shows each picture beside the same view filmed in game.

```sh
npx @team-antioch/sc2-set-finder --open
```

It narrows and ranks as the other finders do, over the sets' **looks**: our words and measurements of 77 sets made only from Blizzard's files (`packages/sc2-asset-catalog/data/set-looks.json`, [ADR 0005](docs/adr/0005-cinematic-sets-ship-our-looks-and-link-their-pictures.md)). Nothing is extracted on its first start, and the pictures are linked from the sc2-mapping-reference gallery. Its options and what a card shows: the [Set Finder's README](packages/sc2-set-finder/README.md).

## Platforms

- **macOS:** CI-tested and tried by hand.
- **Linux:** CI-tested.
- **Windows:** CI-tested, and tried by hand on Windows 11 on ARM64 (login, Jev ranking, logout and extract included). Rendering isn't supported on Windows yet.

CI runs the unit tests and a clean-folder start of the Finder on Windows and Linux for every change, and on macOS once a day.

## Using the library

```js
import { readStockDoodadSources, searchDoodads } from "@team-antioch/sc2-asset-catalog";

// After `npx @team-antioch/sc2-asset-catalog extract` (or the Finder's first start):
const sources = readStockDoodadSources();
const { results } = searchDoodads({ words: ["crate"], biome: ["desert"], limit: 10 }, sources);
```

A search works out its candidates once per sources object, so keep the sources you read for later searches. `cachedStockDoodadSources()` does that for you: it reads them once per set of folders, until `forgetStockDoodadSources()` (call it when a source file changes). Pictures are looked for under the cache folder; `pictureFallback` (a function from a picture's path to another place to look) lets them be found elsewhere too.

The cliff sets are searched the same way, after `npx @team-antioch/sc2-asset-catalog extract-cliffs`:

```js
import { catalogCacheDir, extractedDir, readCliffCatalog, searchCliffSets, tilesetCliffSets } from "@team-antioch/sc2-asset-catalog";

const cliffs = readCliffCatalog({ extractedDir: extractedDir(catalogCacheDir()) });
const walls = searchCliffSets(cliffs, { words: ["metal"], kind: "built", tone: "dark" });
const [natural] = tilesetCliffSets(cliffs, "Agria");
```

And the terrain textures, after `npx @team-antioch/sc2-asset-catalog extract-textures`. A sheet of their gallery pictures, fetched once into the cache folder, comes back as SVG:

```js
import { catalogCacheDir, extractedDir, readTextureCatalog, searchTextures, texturePictureDir, textureSheetSvg, textureSheetTiles } from "@team-antioch/sc2-asset-catalog";

const textures = readTextureCatalog({ extractedDir: extractedDir(catalogCacheDir()) });
const floors = searchTextures(textures, { words: ["grat", "mesh"], kind: "built", tones: ["dark"] });
const { tiles } = await textureSheetTiles(floors.slice(0, 8).map((texture) => ({ texture })), { pictureDir: texturePictureDir() });
const svg = textureSheetSvg(tiles);
```

Every module can also be imported on its own, as `@team-antioch/sc2-asset-catalog/catalog/<name>.js`. The Finder can be started from code with `startFinder` from `@team-antioch/sc2-doodad-finder`. Its options beyond `port`, `budget`, `tickLog` and `cacheDir` are for sc2-adjutant and may change. The Music Finder's `startMusicFinder` and the Set Finder's `startSetFinder` are the same, and the Set Finder's README says how a host lays its own sets over the published ones.

## Tests and the test asks

`pnpm test` runs the unit tests. They use fakes for the game data, the embeddings model and Jev, and make no network calls.

[`test-asks.json`](test-asks.json) holds typical asks, each with the doodads it should find. `pnpm run test-asks` runs the narrowing on each of them with the real model and reports how many of the expected doodads it found and how fast. It also reads a tick log when given one with `--tick-log <folder>`, so the asks you ticked cards from count as tests too. With a key saved by `login` or in `TYPESAFE_API_KEY`, it also has Jev rank every ask, with live calls made only when you run it, and stops before the spend passes `--budget` ($0.50 by default). `--no-rank` makes no calls. CI never calls Jev.

[`test-music-asks.json`](test-music-asks.json) does the same for the Music Finder: scene needs, each with the music files it should find (by base name, or card ids). The first asks are tracks the author picked by ear for real scenes, reworded without any map or story, and are `reviewed`; the rest were chosen from the notes' own words and are not. `pnpm run test-music-asks` runs the narrowing on them with the real model and reports the hit rate and speed (it starts by extracting the music ids into the cache folder if they aren't there), and has Jev rank them too when a key is saved. It needs no audio.

[`test-set-asks.json`](test-set-asks.json) does the same for the Set Finder: places to set a scene, each with the sets it should find, by set id. They were chosen from the looks' own words and are not yet `reviewed`. `pnpm run test-set-asks` runs them, and has Jev rank them too when a key is saved.

[`test-effect-asks.json`](test-effect-asks.json) does the same for the Effect Finder: effects a mapper could want on an actor, each with the effects it should find, by the model's path. They were chosen from the looks' own words and are not yet `reviewed`. `pnpm run test-effect-asks` runs them, and has Jev rank them too when a key is saved.

## Contributing

New and better descriptions, Doodad Uses and music listening notes are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). Why the Finder works the way it does: [docs/adr/](docs/adr/). Terms: [GLOSSARY.md](GLOSSARY.md).

## Licences

- The code is under the [MIT License](LICENSE).
- The doodad descriptions (`packages/sc2-asset-catalog/data/doodad-descriptions.json`), the cliff set descriptions (`packages/sc2-asset-catalog/data/cliff-descriptions.json`), the terrain texture descriptions (`packages/sc2-asset-catalog/data/texture-descriptions.json`), the Doodad Uses (`packages/sc2-asset-catalog/data/doodad-uses/`), the music listening notes (`packages/sc2-asset-catalog/data/music-notes.json`), the cinematic set looks (`packages/sc2-asset-catalog/data/set-looks.json`), the effect looks (`packages/sc2-asset-catalog/data/effect-looks.json`), the unit looks (`packages/sc2-asset-catalog/data/unit-looks.json`), the Heroes of the Storm effect looks (`packages/sc2-hots-effects/data/hots-effect-looks.json`) and the Heroes of the Storm doodad looks (`packages/sc2-hots-doodads/data/hots-doodad-looks.json`) are under [CC BY 4.0](LICENSE-DATA). Attribute as "SC2 doodad descriptions, Doodad Uses, music listening notes, set looks, effect looks, unit looks, HotS effect looks and HotS doodad looks from sc2-asset-catalog, CC BY 4.0".
- The built-in renderer runs [WhiteoutFlakes](https://github.com/FernandoS27/WhiteoutFlakes) by Fernando Sahmkow, under the BSD 3-Clause License. `setup-renderer` builds it from its source, and the packages carry none of its code beyond the few lines quoted in a one-word patch. Its notice is in [THIRD-PARTY-NOTICES.md](packages/sc2-asset-catalog/THIRD-PARTY-NOTICES.md).

## Releasing

Releases go through [Changesets](https://github.com/changesets/changesets) and the [release workflow](.github/workflows/release.yml), which publishes with npm trusted publishing: no npm token is stored anywhere. Once the repository variable `RELEASE` is `on`, each push to `main` opens or updates a version pull request from the changesets, and merging it publishes the new versions. Setting it up, once:

1. Publish each package by hand once, so it exists on npm (0.1.0 for the first two; `@team-antioch/sc2-finder-kit`, `@team-antioch/sc2-music-finder`, `@team-antioch/sc2-set-finder`, `@team-antioch/sc2-effect-finder`, `@team-antioch/sc2-unit-finder`, `@team-antioch/sc2-hots-effects` and `@team-antioch/sc2-hots-doodads` when they are first released): `pnpm install --frozen-lockfile` and `pnpm run build`, then `pnpm publish` (not `npm publish`, which would leave `workspace:*` in the dependencies) in `packages/sc2-asset-catalog`, then `packages/sc2-finder-kit`, then `packages/sc2-doodad-finder`, `packages/sc2-music-finder`, `packages/sc2-set-finder`, `packages/sc2-effect-finder`, `packages/sc2-unit-finder`, `packages/sc2-hots-effects` and `packages/sc2-hots-doodads`. Always build from the root first: packing doesn't build, because Changesets packs both packages at once and one package's build would empty the other's types mid-build.
2. On npmjs.com, add a trusted publisher to each package (the kit's and every finder's, the Effect Finder's too): GitHub Actions, repository `TeamAntioch/sc2-asset-catalog`, workflow `release.yml`.
3. Set the repository variable `RELEASE` to `on`.
