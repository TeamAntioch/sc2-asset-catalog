// @team-antioch/sc2-hots-doodads: Heroes of the Storm's doodad models, described in our own words.
// data/hots-doodad-looks.json holds what we wrote of each family of the storm_doodad_* models: every
// model whose name is the same less its _00, _01 number, which the StarCraft II Editor would call one
// doodad's variations. An agent looked at renders of each model and described what they show. A look
// has the fields of the catalog's doodad descriptions (@team-antioch/sc2-asset-catalog), and a name,
// what the renders get wrong, and its models' paths. Nothing else in the file is extracted from the
// game, and no pictures ship or are linked.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { type DoodadDescription, DoodadDescriptionSchema } from "@team-antioch/sc2-asset-catalog/catalog/doodad-catalog.js";
import { parseJsonFile, TextSchema as Text } from "@team-antioch/sc2-asset-catalog/util/parse-json.js";
import { z } from "zod";

export { DOODAD_DESCRIPTION_FIELDS, DOODAD_KINDS, DOODAD_ROLES, DOODAD_SIZES } from "@team-antioch/sc2-asset-catalog/catalog/doodad-catalog.js";
export type { DoodadDescription } from "@team-antioch/sc2-asset-catalog/catalog/doodad-catalog.js";

/** The shipped looks file: this package's data/hots-doodad-looks.json. */
export const HOTS_DOODAD_LOOKS_PATH = fileURLToPath(new URL("../data/hots-doodad-looks.json", import.meta.url));

export type HotsDoodadModel = {
  /** The model's path in Heroes of the Storm's data. */
  readonly file: string;
  /** What sets it apart from the family's others. */
  readonly note?: string;
};

export type HotsDoodadLook = DoodadDescription & {
  /** A plain title for the family; its id is the game's file name. */
  readonly name: string;
  /** What its renders don't show, or show wrongly. */
  readonly problems?: readonly string[];
  readonly models: readonly HotsDoodadModel[];
};

/** A look's fields, in the file's order. */
export const HOTS_DOODAD_LOOK_FIELDS = ["name", "look", "kind", "size", "role", "story", "biome", "state", "problems", "models"] as const satisfies readonly (keyof HotsDoodadLook)[];

const HotsDoodadLooksSchema = z
  .object({
    about: Text,
    doodads: z.record(
      z.string().regex(/^storm_doodad_[a-z0-9_]+$/, "isn't a doodad family's id"),
      DoodadDescriptionSchema.extend({
        name: Text,
        problems: z.array(Text).min(1).optional(),
        models: z.array(z.object({ file: z.string().regex(/^Assets\/.+\.m3$/, "isn't a model's path"), note: Text.optional() }).strict()).min(1),
      }).strict(),
    ),
  })
  .strict();

/** A looks file's families by id, refused naming `shown` and each issue's family and field when it isn't valid. */
export function parseHotsDoodadLooks(text: string, shown: string): Record<string, HotsDoodadLook> {
  return parseJsonFile(text, shown, HotsDoodadLooksSchema, "a valid HotS doodad looks file").doodads as Record<string, HotsDoodadLook>;
}

/** The shipped looks by family id (or those of `file`). */
export function readHotsDoodadLooks(file: string = HOTS_DOODAD_LOOKS_PATH): Map<string, HotsDoodadLook> {
  return new Map(Object.entries(parseHotsDoodadLooks(readFileSync(file, "utf8"), path.basename(file))));
}
