# Units Ship Our Looks, and Are Searched a Skin at a Time but Found Once

A mapper picks a unit by how it looks, and one unit can look several ways: in its Skins, and in its Forms (sieged, burrowed, lifted off), which the game's data makes units of their own. `data/unit-looks.json` holds what we wrote of each, from frames filmed in the game by sc2-adjutant's unit tour, keyed by the unit's id with a Skin's after a dot (`SiegeTank.SiegeTankJunker`).

**Each look is a card, and a unit is one result.** The Unit Finder narrows and Jev grades every look on its own, so "a rusty scrap-built tank" matches the Skin that is one. `bestPerUnit` then keeps each unit's best-placed look, after the grading, and the result opens on it.

**The game's facts are passed in, not shipped.** The race, what a unit attacks, its abilities, its name and which unit a Form belongs to come from SC2GameData, which the package doesn't hold (ADR-0001). `extract-units.ts` reads them, and a caller gives them to `unitCards`; the site does so when it is built. A unit is read from the melee packages and the one that first defines it, so co-op's changes to a melee unit (its Observer has an attack) don't describe the one a mapper places.

**A look leaves out the player's colour.** The units were filmed as a red player, so a look says "team colour" and its colours don't list red for it. Otherwise most units would match "red".

## Considered Options

- **One card per unit, with all its Skins' words in it.** One result by construction, but the text blurs: a unit with a rusty Skin and a golden one half matches both, the grade is of no picture in particular, and the result can't say which look fits.
- **A result per Skin.** Nothing to merge, but a well-skinned unit would fill the first row with itself.
- **Collapse to one per unit before grading.** Fewer cards for Jev to read, but the narrowing would pick the Skin, on words and embeddings alone, and that choice is what Jev is best at.
