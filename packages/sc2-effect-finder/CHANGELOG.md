# @team-antioch/sc2-effect-finder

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

### Minor Changes

- 80f4623: Add the Effect Finder: ask for an effect model in plain words and get the game's effects that fit, narrowed from the effect looks with the keyword search and embeddings model and ranked by Jev, as the other finders do. It has no page or command yet; sc2-mapping-reference's effect search is built on it.

### Patch Changes

- Updated dependencies [5f8a4c6]
  - @team-antioch/sc2-asset-catalog@0.5.0
  - @team-antioch/sc2-finder-kit@0.5.0
