# @team-antioch/sc2-set-finder

## 0.9.0

### Patch Changes

- c1a1411: The Effect Finder's and Set Finder's keyword searches find a word by its plural and the other way round when the word ends in e: "spike" and "spikes", "vehicle" and "vehicles" now find the same cards. `askWords` gives stems to match by, so "city" comes back as "citi". The Unit, Effect and Set Finders share how they cut and match words, as the kit's `words.js`.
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

- 5cabf0a: The set `interior-cutscene-rohanaintro` is now `interior` (named "Interior"). Its pictures are in the gallery under both ids for now; use `interior`.
- Updated dependencies [5cabf0a]
- Updated dependencies [c27ccc7]
  - @team-antioch/sc2-asset-catalog@0.3.1
  - @team-antioch/sc2-finder-kit@0.3.1

## 0.3.0

### Minor Changes

- 045a53b: Add the Set Finder, `@team-antioch/sc2-set-finder`: ask for a place to film a cutscene in and see Blizzard's campaign cutscene sets that fit, narrowed by keyword and the kit's embeddings over the set looks and ranked by Jev, on a local page with each set's pictures linked from the sc2-mapping-reference gallery. `npx @team-antioch/sc2-set-finder --open` starts it; `startSetFinder`, `openSetFinder`, `setCards` and `setAnswer` let a host lay its own sets over the published ones.

### Patch Changes

- Updated dependencies [5813512]
  - @team-antioch/sc2-asset-catalog@0.3.0
  - @team-antioch/sc2-finder-kit@0.3.0
