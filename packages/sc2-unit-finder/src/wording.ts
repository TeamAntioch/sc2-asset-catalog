// Every word the Unit Finder's ranker sends about how to judge (docs/adr/0001), in one place to audit
// and edit: the four levels Jev grades on, word for word, and its state note and Score question.

/** The four levels, from 0 to 3. Each reads as a situation on its own; Jev is sent these words. */
export const LEVELS = [
  "Doesn't fit: this unit is nothing like what was asked for.",
  "Related but wrong: it shares a race, a colour or a role with the ask, but it would look wrong in its place.",
  "Could work: with a tint, another scale or a new name in the Editor, it could play what was asked.",
  "Exactly this: used as it is, it is the unit asked for.",
] as const;

/** What the state says the ask is about: facts a model may lack. */
export const ABOUT =
  "The author is making a StarCraft II map and is looking for a unit to put in it: a soldier, creature, vehicle, ship, hero or building. " +
  "`ask` is what they typed: what it looks like, what it does, or its name. Each `unit` is one look of a unit, in its default look or a Skin, described from frames of it filmed in the game, with facts from the game's data. " +
  "Team colour is the player's own colour, so those parts can be any colour. " +
  "`tags` are limits the author has set.";

/** Jev's Score question, asked once per candidate with the candidate's card beside it. */
export const JEV_QUESTION = "How well does `unit` fit what `ask` asks for?";

/** Everything Jev is told about units, for the kit's ranker. */
export const JEV_WORDING = { about: ABOUT, question: JEV_QUESTION, field: "unit", levels: LEVELS } as const;
