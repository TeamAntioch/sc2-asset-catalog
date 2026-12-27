# @team-antioch/sc2-doodad-finder

## 0.9.0

### Patch Changes

- Updated dependencies [c1a1411]
- Updated dependencies [aaeefd3]
  - @team-antioch/sc2-finder-kit@0.9.0
  - @team-antioch/sc2-asset-catalog@0.9.0

## 0.8.1

### Patch Changes

- Updated dependencies [6d3f912]
  - @team-antioch/sc2-asset-catalog@0.8.1
  - @team-antioch/sc2-finder-kit@0.8.1

## 0.8.0

### Patch Changes

- @team-antioch/sc2-asset-catalog@0.8.0
- @team-antioch/sc2-finder-kit@0.8.0

## 0.7.0

### Minor Changes

- 63781f1: Link the gallery's pictures from sc2-mapping-reference's site, where they are now served from its media store, and list them from its media list.

  - `CLIFF_GALLERY_URL`, `DOODAD_GALLERY_URL`, `EFFECT_GALLERY_URL`, `SET_GALLERY_URL` and `TEXTURE_GALLERY_URL` are now `https://screference.antioch.games/media/<folder>`, under the new `GALLERY_MEDIA_URL`. The old `raw.githubusercontent.com/.../main/public/<folder>` links will stop working when the pictures leave sc2-mapping-reference's repository, so versions before this one will lose their pictures then.
  - `galleryFileNames` reads the media list at `GALLERY_MANIFEST_URL` (`.../media/manifest.json`) in one request, instead of GitHub's API with a `git clone` when it refused. There is no rate limit, no `GITHUB_TOKEN`, and no git needed. It throws when the list can't be read, rather than giving an empty gallery. The folders are now named as the list names them: `DOODAD_GALLERY_FOLDER` is `doodads/`, `CLIFF_GALLERY_FOLDER` is `cliffs/` and `TEXTURE_GALLERY_FOLDER` is `tilesets/`.
  - Removed: `GALLERY_TREE_URL`, `GALLERY_GIT_URL`, `gitTreeFiles` and the `ListGitTree` type, the `listGitTree` and `env` options of `galleryFileNames`, `listGitTree` in `FetchOptions` and the extract options, and the Doodad Finder's `listGitTree` start option.
  - The doodad search's sources take `galleryBase`, where a candidate's gallery picture is linked from (`DOODAD_GALLERY_URL` by default), as the other picture helpers take `base`.
  - The gallery listing no longer takes the `_md` medium thumbnails for pictures.

### Patch Changes

- Updated dependencies [63781f1]
  - @team-antioch/sc2-asset-catalog@0.7.0
  - @team-antioch/sc2-finder-kit@0.7.0

## 0.6.1

### Patch Changes

- Updated dependencies [6474e60]
  - @team-antioch/sc2-asset-catalog@0.6.1
  - @team-antioch/sc2-finder-kit@0.6.1

## 0.6.0

### Patch Changes

- Updated dependencies [3deea0c]
  - @team-antioch/sc2-asset-catalog@0.6.0
  - @team-antioch/sc2-finder-kit@0.6.0

## 0.5.0

### Patch Changes

- Updated dependencies [5f8a4c6]
  - @team-antioch/sc2-asset-catalog@0.5.0
  - @team-antioch/sc2-finder-kit@0.5.0

## 0.4.0

### Patch Changes

- Updated dependencies [0ed8f1e]
- Updated dependencies [2aaef6b]
- Updated dependencies [3c7a97e]
  - @team-antioch/sc2-asset-catalog@0.4.0
  - @team-antioch/sc2-finder-kit@0.4.0

## 0.3.1

### Patch Changes

- Updated dependencies [5cabf0a]
- Updated dependencies [c27ccc7]
  - @team-antioch/sc2-asset-catalog@0.3.1
  - @team-antioch/sc2-finder-kit@0.3.1

## 0.3.0

### Patch Changes

- Updated dependencies [5813512]
  - @team-antioch/sc2-asset-catalog@0.3.0
  - @team-antioch/sc2-finder-kit@0.3.0

## 0.2.0

### Patch Changes

- 1c4f357: Add `gatewayTranslator`, a kit translator that asks `amazon/nova-micro` through Vercel's AI Gateway (one fetch, no SDK, a prompt with the game's localized names), and `cachingTranslator`, which asks once per ask. The Doodad Finder's `openFinder` passes a `translator` through, and its test command takes `--translate` (with `VERCEL_API_GATEWAY_KEY`) and reports the hit rate of the asks in other scripts apart. `timings.total` in the kit's narrowing no longer includes translating, which is reported as `timings.translate`. The test asks gain Russian and Korean versions of the typical mappers' asks: searched as typed they find 3% of their expected doodads, translated 93%.
- 262860d: Move what the Doodad Finder shares with other finders into a new package, `@team-antioch/sc2-finder-kit`: the local server and page shell, the embeddings model and its vector cache, the Jev ranker with its key file, login and spend cap, the ask timing, the tray and the test-ask cases. The Doodad Finder is a layer on the kit and behaves as before (its asks go through the kit's rank budget, which never cuts them at the default 200 candidates); every module it had still imports from `@team-antioch/sc2-doodad-finder/<module>.js`.
- 1c4f357: Translate asks in Latin-script languages too (Spanish, German, French, Portuguese, Polish...). A new language detector slot says whether an ask is English; `jevLanguageDetector` asks Jev one Choice question (about 110 ms and under two thousandths of a cent a call), and `cachingDetector` remembers each answer. `openFinder` takes a `languageDetector`: an ask made only of the catalog's own English words is English with no call, and any other ask in Latin script is put to the detector and translated unless it says English; a detector that fails or can't tell counts as not English. `Translation` gains `translated` and `detection`, and `translateAsk` takes the detector and vocabulary as options. The Doodad Finder's test command takes `--detect jev|vocabulary|none` and reports the hit rate by language. The test asks gain Spanish, German, French, Portuguese and Polish versions: as typed the asks in other languages find 32% of their expected doodads, with Jev checking Latin-script asks and translating 99%.
- Updated dependencies [2ec6100]
- Updated dependencies [8ed4b3a]
- Updated dependencies [a98e4d6]
- Updated dependencies [1c4f357]
- Updated dependencies [262860d]
- Updated dependencies [1c4f357]
- Updated dependencies [1c4f357]
- Updated dependencies [262860d]
- Updated dependencies [b10c2b3]
- Updated dependencies [1c4f39e]
- Updated dependencies [2ec6100]
- Updated dependencies [b10c2b3]
- Updated dependencies [b10c2b3]
  - @team-antioch/sc2-asset-catalog@0.2.0
  - @team-antioch/sc2-finder-kit@0.2.0

## 0.1.2

### Patch Changes

- 0007af9: What the first hand test on Windows found:

  - When the embeddings model can't load because the Microsoft Visual C++ Redistributable is missing, the Finder now says what to install, and where to get it, for this machine's architecture.
  - On Windows, hints say `npx.cmd`, which PowerShell's default policy runs.
  - A failed ranking is printed in the terminal, as well as shown on the page.
  - The start line counts the cards embedded, so cards that share a text both count.

- Updated dependencies [0007af9]
  - @team-antioch/sc2-asset-catalog@0.1.2

## 0.1.1

### Patch Changes

- 3c4d485: The first release published from GitHub Actions through npm trusted publishing, with provenance. The README now says the blocked-install-scripts warning from newer npm versions is harmless.
- Updated dependencies [3c4d485]
  - @team-antioch/sc2-asset-catalog@0.1.1
