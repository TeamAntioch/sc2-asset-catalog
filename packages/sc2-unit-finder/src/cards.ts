// The Unit Finder's cards (docs/adr/0008): one per look, so a unit has one for its default look, one
// for each Skin and one for each Form, made from what we wrote of it and the game's facts the caller
// passes in. A card's text is what Jev judges. The embeddings model reads it without the name, the
// abilities and the death: a name says who it is, not what it looks like, and the keyword search
// finds those.

import type { UnitFacts } from "@team-antioch/sc2-asset-catalog/catalog/extract-units.js";
import { type UnitLook, unitOfLookKey, readUnitLooks } from "@team-antioch/sc2-asset-catalog/catalog/unit-looks.js";
import type { FinderCard } from "@team-antioch/sc2-finder-kit/card.js";

export type UnitCard = FinderCard & {
  /** The Unit it is a look of: what `bestPerUnit` keeps one of. */
  readonly unit: string;
  /** The id of the unit pictured: the Unit's own, or its Form's. */
  readonly form: string;
  readonly skin?: string;
  readonly look: UnitLook;
  readonly facts: UnitFacts;
};

/** What its weapons do, in a sentence; none for a unit filmed attacking without one, as through an ability. */
function fights({ attack }: UnitLook, { attacks, reach }: UnitFacts): string {
  if (attacks.length === 0) return attack ? "" : "Has no weapon.";
  const targets = attacks.length === 2 ? "ground and air units" : `${attacks[0]} units only`;
  return `Attacks ${targets}${reach ? `, ${reach}` : ""}.`;
}

/** A card's text, and what the embeddings model reads of it. */
export function cardTexts(look: UnitLook, facts: UnitFacts): { readonly text: string; readonly embedText: string } {
  const what = `${facts.race === "other" ? "" : `${facts.race} `}${facts.kind === "structure" ? "structure" : facts.kind === "hero" ? "hero" : "unit"}`;
  const lines = [
    look.look,
    `Colours: ${look.colors.join(", ")}`,
    `Facets: ${look.facets.join(", ")}`,
    `Suits: ${look.suits.join("; ")}`,
    `Size: ${look.size} next to a Marine`,
    ...(look.attack ? [`Attack: ${look.attack}`] : []),
    [facts.moves === "air" ? "Flies." : facts.kind === "structure" ? "" : facts.immobile ? "Can't move." : "Moves on the ground.", fights(look, facts), ...(facts.traits.length ? [`Traits: ${facts.traits.join(", ")}.`] : [])].filter(Boolean).join(" "),
  ];
  const named = `${facts.name}${facts.skinName ? `, ${facts.skinName} Skin` : ""} (${what}, ${look.body})`;
  return {
    text: [named, ...lines, ...(facts.abilities.length ? [`Abilities: ${facts.abilities.join(", ")}`] : []), `Death: ${look.death}`].join("\n"),
    embedText: [`A ${what}, ${look.body}`, ...lines].join("\n"),
  };
}

/** One look's card. */
export function unitCard(key: string, look: UnitLook, facts: UnitFacts): UnitCard {
  const { unit: form, skin } = unitOfLookKey(key);
  return { id: key, name: facts.name, ...cardTexts(look, facts), unit: facts.unit, form, ...(skin ? { skin } : {}), look, facts };
}

/** A card for every shipped look (or those of `looks`), by name, with `facts` by the look's key. Refused when a look has none. */
export function unitCards(facts: ReadonlyMap<string, UnitFacts>, looks: ReadonlyMap<string, UnitLook> = readUnitLooks()): UnitCard[] {
  const without = [...looks.keys()].filter((key) => !facts.has(key));
  if (without.length) throw new Error(`No facts for these unit looks: ${without.join(", ")}`);
  return [...looks].map(([key, look]) => unitCard(key, look, facts.get(key)!)).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

/** Each unit's first card in `found`, in its order: given the ranked list, every unit once, in its best-fitting look. */
export function bestPerUnit<T extends { readonly card: UnitCard }>(found: readonly T[]): T[] {
  const seen = new Set<string>();
  return found.filter(({ card }) => !seen.has(card.unit) && seen.add(card.unit));
}
