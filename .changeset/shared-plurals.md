---
"@team-antioch/sc2-finder-kit": minor
"@team-antioch/sc2-effect-finder": patch
"@team-antioch/sc2-set-finder": patch
---

The Effect Finder's and Set Finder's keyword searches find a word by its plural and the other way round when the word ends in e: "spike" and "spikes", "vehicle" and "vehicles" now find the same cards. `askWords` gives stems to match by, so "city" comes back as "citi". The Unit, Effect and Set Finders share how they cut and match words, as the kit's `words.js`.
