# @team-antioch/sc2-asset-catalog

## 0.9.0

### Minor Changes

- aaeefd3: The Unit Finder: ask for a unit in plain words and get the units and Skins that look like it. The catalog has the looks of the game's units, heroes and structures and of their Skins, 1,844 in all (`data/unit-looks.json`), written from frames of each filmed in the game. Looks drawn just alike share one text: `readSameUnitLooks` says which.

## 0.8.1

### Patch Changes

- 6d3f912: Rendered sheets keep their dark tones: shadows no longer turn into black and coloured blotches. Run `setup-renderer` again to patch and rebuild the viewer you have; `render` then draws your doodads again by itself. `setup-renderer` also no longer asks for Xcode's Metal toolchain, which the viewer never needed.

## 0.8.0

## 0.7.0

### Minor Changes

- 63781f1: Link the gallery's pictures from sc2-mapping-reference's site, where they are now served from its media store, and list them from its media list.

  - `CLIFF_GALLERY_URL`, `DOODAD_GALLERY_URL`, `EFFECT_GALLERY_URL`, `SET_GALLERY_URL` and `TEXTURE_GALLERY_URL` are now `https://screference.antioch.games/media/<folder>`, under the new `GALLERY_MEDIA_URL`. The old `raw.githubusercontent.com/.../main/public/<folder>` links will stop working when the pictures leave sc2-mapping-reference's repository, so versions before this one will lose their pictures then.
  - `galleryFileNames` reads the media list at `GALLERY_MANIFEST_URL` (`.../media/manifest.json`) in one request, instead of GitHub's API with a `git clone` when it refused. There is no rate limit, no `GITHUB_TOKEN`, and no git needed. It throws when the list can't be read, rather than giving an empty gallery. The folders are now named as the list names them: `DOODAD_GALLERY_FOLDER` is `doodads/`, `CLIFF_GALLERY_FOLDER` is `cliffs/` and `TEXTURE_GALLERY_FOLDER` is `tilesets/`.
  - Removed: `GALLERY_TREE_URL`, `GALLERY_GIT_URL`, `gitTreeFiles` and the `ListGitTree` type, the `listGitTree` and `env` options of `galleryFileNames`, `listGitTree` in `FetchOptions` and the extract options, and the Doodad Finder's `listGitTree` start option.
  - The doodad search's sources take `galleryBase`, where a candidate's gallery picture is linked from (`DOODAD_GALLERY_URL` by default), as the other picture helpers take `base`.
  - The gallery listing no longer takes the `_md` medium thumbnails for pictures.

## 0.6.1

### Patch Changes

- 6474e60: Describe six doodads from their new gallery pictures: the angled abandoned colonist ship, the Xel'Naga hologram, the Purifier screens, the small Xel'Naga temple pieces and their destroyed ones, and the Zhakul'Das temple.

## 0.6.0

### Patch Changes

- 3deea0c: Add Doodad Uses for 4 doodads: ArmoredDoor, Korhal_SpacePort_Container, SpaceArmoredDoor, SpaceCage.

## 0.5.0

### Minor Changes

- 5f8a4c6: Add the effect library: `data/effect-looks.json` describes what each of the game's effect models (the `.m3` files under `Assets/Effects`) looks like, written from frames of it filmed in the game, keyed by the model's path. `catalog/effect-looks.js` reads it (`readEffectLooks`, `parseEffectLooks`) and gives each effect's picture in the sc2-mapping-reference gallery (`effectPictureUrl`).

## 0.4.0

### Minor Changes

- 0ed8f1e: Cliff sets join the catalog. `data/cliff-descriptions.json` describes 142 cliff sets (look, kind, tone and the ground each pairs with), and the new `extract-cliffs` command builds each tileset's cliff sets and each set's gallery picture from SC2GameData into the cache. `readCliffCatalog`, `getCliffSet`, `searchCliffSets`, `tilesetCliffSets`, `cliffSetKind`, `cliffSetNaming` and `cliffPictureUrl` read, search and link them. `galleryFileNames` takes a `folder` to list another of the gallery's folders.
- 2aaef6b: The decal catalog: `data/decal-descriptions.json` says what every variation of every decal doodad shows (its look, glyphs and the text it reads, shape, whether it tiles and its use), with `readDecalCatalog`, `findDecalVariations`, `isScatterable` and `formatDecalVariations` to search it. The new `extract-decals <folder>` command reads each variation's texture and box in cells from the decals' model files, extracted from your own install with cascx, into the cache. With ImageMagick it also builds a picture of each variation and a numbered sheet of each decal doodad.
- 3c7a97e: Terrain textures join the catalog. `data/texture-descriptions.json` describes 643 terrain textures (look, kind, tone and the palette roles each suits), and the new `extract-textures` command builds each tileset's blend textures and each texture's file, name and gallery picture from SC2GameData into the cache. `readTextureCatalog`, `getTexture`, `lookUpTextures`, `searchTextures` and `tilesetTextures` read, look up and search them. `texturePicture`, `texturePictureUrl`, `textureSheetTiles` and `textureSheetSvg` fetch their gallery pictures into the cache and draw a labelled sheet of them as SVG. Two textures that had been matched to another texture's picture, `KorhalWastes_1` and `UmojaEx3_1`, now have their own pictures, and their descriptions were rewritten from them.

## 0.3.1

### Patch Changes

- 5cabf0a: The set `interior-cutscene-rohanaintro` is now `interior` (named "Interior"). Its pictures are in the gallery under both ids for now; use `interior`.
- c27ccc7: File locks no longer fail on Windows when one caller opens a lock file while another is removing it.

## 0.3.0

### Minor Changes

- 5813512: Add the cinematic sets' looks: `data/set-looks.json` holds what we wrote and measured of 77 sets from Blizzard's campaign cutscenes, read with `readSetLooks()` from `catalog/set-looks.js`, and `setPictureUrl()` gives each picture's address in the sc2-mapping-reference gallery.

## 0.2.0

### Minor Changes

- 2ec6100: Export `DEFAULT_DEPENDENCY_NAME` (`Void (Mod)`), the dependency every map has, so a finder can name it when an id needs nothing more.
- b10c2b3: Export the music search's shared rules (`FACTION_FEEL`, `factionsOfFeel`, `withinRange`, `secondsOverlap`) so the Music Finder matches the way the search does.
- b10c2b3: Add the music's listening notes and a search over them. `data/music-notes.json` holds what we wrote and measured of 702 of the game's music files, keyed by file base name (Gemini's description, mood, tension, valence, sections and uses; our length, loudness and tempo), under CC BY 4.0. `sc2-asset-catalog extract-music` builds every callable music id (923 Soundtracks and 431 Sounds), its files, its dependency and where Blizzard's scripts use it into your cache from a mirror of the game's data, and `readMusicCatalog` joins them to the notes. `searchMusic` searches by words and filters by rating, length, kind, faction, role and dependency. No audio ships.

### Patch Changes

- 8ed4b3a: Add Doodad Uses for 21 doodads: CharBones, DeadPrimalisk, DeadQueen, DeadTendrils, DOM_LabCrates, FireMedium, JarbanMinor_Crate, Korhal_Platform_BurntEdgePieces, Korhal_Platform_Debris, Korhal_SpacePort_Container_Destroyed, ShipPlating, Smoke_Pillar_Tall_DT, SmokeMedium, SpacePlatformWallDebris, SpacePlatformWallDebrisLarge, SpaceScrap, WreckedBattlecruiser, ZergBonePileMedium, ZergCarcasses, ZergCarcassesMedium, ZerusChrysalisSpike.
- a98e4d6: Add Doodad Uses for 10 doodads: BattleStation_CliffStructures, BattleStation_MechBridgeDestroyed, Decal_Baked, DOM_LabConsoles, DominionLandingPad, Korhal_Platform_BurntEdgePieces, KorhalGeneratorCoreDoodadWorkUnnamed, SpaceDockEquipment, SpacePlatformGroundDecals, SpacePlatformWallDebris.
- 262860d: Move what the Doodad Finder shares with other finders into a new package, `@team-antioch/sc2-finder-kit`: the local server and page shell, the embeddings model and its vector cache, the Jev ranker with its key file, login and spend cap, the ask timing, the tray and the test-ask cases. The Doodad Finder is a layer on the kit and behaves as before (its asks go through the kit's rank budget, which never cuts them at the default 200 candidates); every module it had still imports from `@team-antioch/sc2-doodad-finder/<module>.js`.
- b10c2b3: Fix what review found in the music extraction. An id is map-local only when every definition of it is in one map (9 ids were hidden that any map can play, such as `VictoryMusic`), and then takes its campaign's or mod's dependency; a package outside the load order's list no longer loads after the maps; an id that is both a Soundtrack and a Sound gets only the uses that call it as that kind; roles match at the start of a word (`Halloween` is no longer `low`); a function's name is found after any galaxy return type; a file fetch backs off between retries and a concurrency below 1 is refused; a notes file that can't be parsed no longer fails `extract-music` after it wrote the cache; the denylist check reads notes' keys; one rule (`musicFileName`) makes a file's key for the notes' builder and the join.
- 2ec6100: Fix what review found in the Music Finder. An aborted range request no longer leaks a file descriptor (the audio route pipes with `pipeline`); a `Range` header that is invalid, several ranges or another unit is ignored and the whole file sent, with a 416 only for a well-formed range the file can't meet; a section time of `h:mm:ss` or none no longer seeks to NaN; `--port ''` and `--budget ''` are refused; a file still loading no longer starts at the position of the one chosen before it; a half-typed filter isn't overwritten by a state event, and a range typed 4-2 is sent as 2-4. The catalog's `dependencyName` now lives in `catalog/doodad-dependencies.js` (still re-exported from `doodad-card-html.js`); the four packages release together, so the Music Finder's pin of the catalog has it.

## 0.1.2

### Patch Changes

- 0007af9: What the first hand test on Windows found:

  - When the embeddings model can't load because the Microsoft Visual C++ Redistributable is missing, the Finder now says what to install, and where to get it, for this machine's architecture.
  - On Windows, hints say `npx.cmd`, which PowerShell's default policy runs.
  - A failed ranking is printed in the terminal, as well as shown on the page.
  - The start line counts the cards embedded, so cards that share a text both count.

## 0.1.1

### Patch Changes

- 3c4d485: The first release published from GitHub Actions through npm trusted publishing, with provenance. The README now says the blocked-install-scripts warning from newer npm versions is harmless.
