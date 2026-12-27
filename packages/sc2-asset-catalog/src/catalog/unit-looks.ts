import { readFileSync } from "node:fs";
import path from "node:path";

import { z } from "zod";

import { parseJsonFile, TextSchema as Text } from "../util/parse-json.js";
import { UNIT_LOOKS_PATH } from "./catalog-dirs.js";

// The units' looks: data/unit-looks.json holds what we wrote of each of the game's units, in its
// default look and in each of its Skins. An agent looked at frames of the unit filmed in the game on
// plain ground (sc2-adjutant's unit tour) and described what it shows, keyed by the unit's id.
// Nothing else in it is extracted from the game.

/** What a unit is, to the eye: how its body is built, not what the game's data calls it. */
export const UNIT_BODIES = ["humanoid", "beast", "insect", "serpent", "walker", "vehicle", "ship", "building"] as const;
export type UnitBody = (typeof UNIT_BODIES)[number];

/** Its size, next to a Marine, which is `medium`. */
export const UNIT_SIZES = ["tiny", "small", "medium", "large", "huge"] as const;
export type UnitSize = (typeof UNIT_SIZES)[number];

/** What we wrote of one unit, in one Skin or its default look. */
export type UnitLook = {
  readonly body: UnitBody;
  /** Plain sentences: its shape, materials and what stands out, with "team colour" for what takes the player's. */
  readonly look: string;
  /** Its own main colours, lowercase, leaving out the player's. */
  readonly colors: readonly string[];
  readonly size: UnitSize;
  /** What its attack looks like; left out when it showed none. */
  readonly attack?: string;
  readonly death: string;
  /** Short lowercase search words. */
  readonly facets: readonly string[];
  /** What a mapper could use it for, in general words. */
  readonly suits: readonly string[];
  readonly confidence: "high" | "medium" | "low";
  /** What is wrong with its frames, or what they can't show. */
  readonly problems: readonly string[];
};

const Texts = z.array(Text);

/** A look as the file holds it: these fields and nothing else (no stats, abilities or names from the game). */
export const UnitLookSchema = z
  .object({
    body: z.enum(UNIT_BODIES),
    look: z.string().min(30),
    colors: Texts.min(1),
    size: z.enum(UNIT_SIZES),
    attack: Text.optional(),
    death: Text,
    facets: Texts.min(3),
    suits: Texts.min(1),
    confidence: z.enum(["high", "medium", "low"]),
    problems: Texts,
  })
  .strict();

/** The fields a look may have, in the order the file writes them. */
export const UNIT_LOOK_FIELDS = ["body", "look", "colors", "size", "attack", "death", "facets", "suits", "confidence", "problems"] as const;

/** A unit's id, and a Skin's after a dot: `Stalker`, `Stalker.StalkerTaldarim`. */
const UnitLookKey = z.string().regex(/^\w+(\.\w+)?$/);

const UnitLooksFileSchema = z.object({ about: Text, units: z.record(UnitLookKey, UnitLookSchema), same: z.record(UnitLookKey, UnitLookKey).optional() }).strict();

/** A looks file: each look by key, and the looks that are drawn just as another is, by the key of that one. */
export type UnitLooksFile = { readonly units: Readonly<Record<string, UnitLook>>; readonly same: Readonly<Record<string, string>> };

/** The key a unit's look has in the file. */
export const unitLookKey = (unit: string, skin?: string): string => (skin ? `${unit}.${skin}` : unit);

/** The unit and the Skin, if any, a key names. */
export function unitOfLookKey(key: string): { readonly unit: string; readonly skin?: string } {
  const [unit = "", skin] = key.split(".");
  return skin ? { unit, skin } : { unit };
}

/** A looks file, refused naming `shown` and each issue's unit and field when it isn't valid, or a `same` that names no look or one that has its own. */
export function parseUnitLooks(text: string, shown: string): UnitLooksFile {
  const { units, same = {} } = parseJsonFile(text, shown, UnitLooksFileSchema, "a valid unit looks file");
  const wrong = Object.entries(same).filter(([key, other]) => key in units || !(other in units));
  if (wrong.length) throw new Error(`${shown} isn't a valid unit looks file: same: ${wrong.map(([key, other]) => `${key} as ${other}`).join(", ")}: the first must have no look of its own, and the second one`);
  return { units: units as Record<string, UnitLook>, same };
}

const readFile = (file: string): UnitLooksFile => parseUnitLooks(readFileSync(file, "utf8"), path.basename(file));

/** The shipped looks by key (or those of `file`), in order: a look that is the same as another's is in it under its own key too. */
export function readUnitLooks(file: string = UNIT_LOOKS_PATH): Map<string, UnitLook> {
  const { units, same } = readFile(file);
  const all = [...Object.entries(units), ...Object.entries(same).map(([key, other]): [string, UnitLook] => [key, units[other]!])];
  return new Map(all.sort(([a], [b]) => (a < b ? -1 : 1)));
}

/** The key of the look whose pictures each look without its own shares, by its key. */
export const readSameUnitLooks = (file: string = UNIT_LOOKS_PATH): Map<string, string> => new Map(Object.entries(readFile(file).same));
