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

const UnitLooksFileSchema = z.object({ about: Text, units: z.record(UnitLookKey, UnitLookSchema) }).strict();

/** The key a unit's look has in the file. */
export const unitLookKey = (unit: string, skin?: string): string => (skin ? `${unit}.${skin}` : unit);

/** The unit and the Skin, if any, a key names. */
export function unitOfLookKey(key: string): { readonly unit: string; readonly skin?: string } {
  const [unit = "", skin] = key.split(".");
  return skin ? { unit, skin } : { unit };
}

/** The looks file's units by key, refused naming `shown` and each issue's unit and field when it isn't valid. */
export function parseUnitLooks(text: string, shown: string): Record<string, UnitLook> {
  return parseJsonFile(text, shown, UnitLooksFileSchema, "a valid unit looks file").units as Record<string, UnitLook>;
}

/** The shipped looks by key (or those of `file`). */
export function readUnitLooks(file: string = UNIT_LOOKS_PATH): Map<string, UnitLook> {
  return new Map(Object.entries(parseUnitLooks(readFileSync(file, "utf8"), path.basename(file))));
}
