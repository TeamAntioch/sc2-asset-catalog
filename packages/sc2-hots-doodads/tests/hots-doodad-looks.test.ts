// The shipped HotS doodad looks (data/hots-doodad-looks.json): what we wrote of each family of Heroes
// of the Storm's doodad models from renders of them, with nothing else from the game but the models'
// paths. As with the effects' looks, a test can check their shape, and that the words name no hero,
// place or game from a fixed list; names kept outside this repo (MUSIC_NOTES_DENYLIST) are checked by
// the last test when that variable is set.
import { readFileSync } from "node:fs";

import { findDeniedNames, parseDenylist } from "@team-antioch/sc2-asset-catalog/catalog/music-notes.js";
import { describe, expect, it } from "vitest";

import { HOTS_DOODAD_LOOK_FIELDS, HOTS_DOODAD_LOOKS_PATH, type HotsDoodadLook, parseHotsDoodadLooks, readHotsDoodadLooks } from "../src/index.js";

const text = readFileSync(HOTS_DOODAD_LOOKS_PATH, "utf8");
const raw = JSON.parse(text) as { about: string; doodads: Record<string, HotsDoodadLook> };
const families = Object.entries(raw.doodads);
/** What we wrote of a family: its look without the models' paths. */
const words = ({ models, ...look }: HotsDoodadLook) => JSON.stringify([look, models.map(({ note }) => note)]);

describe("the shipped HotS doodad looks", () => {
  it("are a valid looks file, by family in order", () => {
    expect(() => parseHotsDoodadLooks(text, "hots-doodad-looks.json")).not.toThrow();
    const ids = families.map(([id]) => id);
    expect(ids.length).toBeGreaterThan(1900);
    expect(ids).toEqual([...ids].sort());
    expect(readHotsDoodadLooks().size).toBe(ids.length);
  });

  it("hold only our fields, in the file's order", () => {
    for (const [id, look] of families) expect(Object.keys(look), id).toEqual(HOTS_DOODAD_LOOK_FIELDS.filter((field) => field in look));
  });

  it("list each family's own models, each once", () => {
    const files = families.flatMap(([id, { models }]) => {
      for (const { file } of models) expect(file.toLowerCase().replace(/^.*\//, "").replace(/(_\d+)?\.m3$/, "")).toBe(id);
      return models.map(({ file }) => file.toLowerCase());
    });
    expect(new Set(files).size).toBe(files.length);
  });

  it("carry no link or address, and file paths only as the models'", () => {
    for (const [id, look] of families) expect(words(look), id).not.toMatch(/https?:|www\.|@\w+\.\w|\.(m3|dds|stormmod|stormmap)\b|assets[\\/]|storm_/i);
  });

  it("are written with two-space indentation, as the other data files are", () => {
    expect(text).toBe(`${JSON.stringify(raw, null, 2)}\n`);
  });
});

describe("the one rule", () => {
  // The models' file names carry battlegrounds' and heroes' names; the words never do. Names that are
  // also plain English (Nova, Butcher, Raven, Blaze) are left out.
  const NAMES = [
    "Alarak", "Alexstrasza", "Artanis", "Arthas", "Auriel", "Azmodan", "Diablo", "Garrosh", "Gazlowe", "Gul'dan", "Hanzo", "Illidan", "Imperius", "Jaina", "Kerrigan", "Leoric", "Malthael", "Mephisto",
    "Muradin", "Ragnaros", "Raynor", "Stukov", "Sylvanas", "Tassadar", "Thrall", "Tychus", "Tyrael", "Uther", "Zagara", "Zeratul", "Mengsk", "Blackheart",
    "Hanamura", "Braxis", "Volskaya", "Alterac", "Luxoria", "Kingscrest", "King's Crest", "Ravencourt", "Raven Court", "Tristram", "Korhal", "Azeroth", "Zerus", "Stormwind", "Warcraft", "Overwatch", "StarCraft", "Heroes of the Storm",
  ];
  const escape = (name: string) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  it("the looks name no hero, place or game, even where the model's path does", () => {
    const named = families.flatMap(([id, look]) => NAMES.filter((name) => new RegExp(`(?<!\\p{L})${escape(name)}(?!\\p{L})`, "iu").test(words(look))).map((name) => `${id}: ${name}`));
    expect(named).toEqual([]);
  });
});

describe("parsing a looks file", () => {
  const look = { name: "Red Brick", look: "a single worn red clay brick", kind: "built", size: "tiny", role: "clutter", story: ["city"], biome: ["any"], models: [{ file: "Assets/Doodads/storm_doodad_brick/storm_doodad_brick_00.m3", note: "whole" }] };
  const file = (doodads: Record<string, unknown>) => JSON.stringify({ about: "x", doodads });

  it("takes a look", () => {
    expect(parseHotsDoodadLooks(file({ storm_doodad_brick: look }), "ok.json").storm_doodad_brick?.name).toBe("Red Brick");
  });

  it.each([
    ["a field that isn't ours", { storm_doodad_brick: { ...look, textures: 3 } }],
    ["a family with no models", { storm_doodad_brick: { ...look, models: [] } }],
    ["an id that isn't a family's", { Brick: look }],
  ])("refuses %s, naming the file", (_, doodads) => {
    expect(() => parseHotsDoodadLooks(file(doodads), "bad.json")).toThrow(/bad\.json isn't a valid HotS doodad looks file/);
  });
});

describe("names that must not ship", () => {
  it.skipIf(!process.env.MUSIC_NOTES_DENYLIST)("are not named by the shipped looks (names from MUSIC_NOTES_DENYLIST)", () => {
    const terms = parseDenylist(readFileSync(process.env.MUSIC_NOTES_DENYLIST!, "utf8"));
    expect(findDeniedNames(Object.fromEntries(families.map(([id, look]) => [id, words(look)])), terms)).toEqual([]);
  });
});
