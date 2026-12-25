// The shipped unit looks (data/unit-looks.json): what we wrote of each unit from frames of it filmed
// in game, keyed by its id, with nothing else from the game.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { UNIT_LOOKS_PATH } from "../src/catalog/catalog-dirs.js";
import { parseUnitLooks, readSameUnitLooks, readUnitLooks, UNIT_LOOK_FIELDS, unitLookKey, unitOfLookKey } from "../src/catalog/unit-looks.js";

const text = readFileSync(UNIT_LOOKS_PATH, "utf8");
const raw = JSON.parse(text) as { about: string; units: Record<string, Record<string, unknown>>; same?: Record<string, string> };
const same = raw.same ?? {};

describe("the shipped unit looks", () => {
  it("are a valid looks file, by key in order", () => {
    expect(() => parseUnitLooks(text, "unit-looks.json")).not.toThrow();
    const keys = Object.keys(raw.units);
    expect(keys).toEqual([...keys].sort());
    expect(Object.keys(same)).toEqual(Object.keys(same).sort());
    expect(readUnitLooks().size).toBe(keys.length + Object.keys(same).length);
  });

  it("have a unit's default look wherever they have one of its Skins", () => {
    const looks = readUnitLooks();
    expect([...looks.keys()].filter((key) => !looks.has(unitOfLookKey(key).unit))).toEqual([]);
  });

  it("hold only our fields, in the file's order", () => {
    for (const [key, look] of Object.entries(raw.units)) expect(Object.keys(look), key).toEqual(UNIT_LOOK_FIELDS.filter((field) => field in look));
  });

  it("carry no link, address or file path", () => {
    for (const [key, look] of Object.entries(raw.units)) expect(JSON.stringify(look), key).not.toMatch(/https?:|www\.|@\w+\.\w|\.(m3|dds|sc2(mod|map|campaign))\b|assets[\\/]/i);
  });

  it("say in the file that the words are ours and what team colour means", () => {
    expect(raw.about).toMatch(/our own words/);
    expect(raw.about).toMatch(/nothing else here is extracted from the game/);
    expect(raw.about).toMatch(/team colour/);
  });

  it("are written with two-space indentation, as the other data files are", () => {
    expect(text).toBe(`${JSON.stringify(raw, null, 2)}\n`);
  });

  it("name no character, even where the unit's id does", () => {
    const heroes = ["Abathur", "Alarak", "Artanis", "Dehaka", "Fenix", "Horner", "Karax", "Kerrigan", "Mengsk", "Nova", "Raynor", "Stetmann", "Stukov", "Swann", "Tosh", "Tychus", "Vorazun", "Zagara", "Zeratul", "Zurvan", "Amon", "Narud", "Rohana", "Selendis", "Valerian"];
    const named = Object.entries(raw.units).flatMap(([key, look]) => heroes.filter((hero) => new RegExp(`\\b${hero}\\b`, "i").test(JSON.stringify(look))).map((hero) => `${key}: ${hero}`));
    expect(named).toEqual([]);
  });
});

describe("a look's key", () => {
  it("is the unit's id, with its Skin's after a dot", () => {
    expect(unitLookKey("Stalker")).toBe("Stalker");
    expect(unitOfLookKey(unitLookKey("Stalker", "StalkerTaldarim"))).toEqual({ unit: "Stalker", skin: "StalkerTaldarim" });
    expect(unitOfLookKey("Stalker")).toEqual({ unit: "Stalker" });
  });
});

describe("parsing a looks file", () => {
  const look = { body: "beast", look: "A low, fast creature on four clawed legs.", colors: ["tan"], size: "small", death: "Bursts.", facets: ["claws", "fast", "small"], suits: ["swarm"], confidence: "high", problems: [] };
  const file = (units: Record<string, unknown>) => JSON.stringify({ about: "x", units });

  it("takes a look with no attack", () => {
    expect(parseUnitLooks(file({ Zergling: look }), "ok.json")).toHaveProperty("units.Zergling.body", "beast");
  });

  it("gives a look that is the same as another's its words, and says whose pictures it shares", () => {
    const text = readFileSync(UNIT_LOOKS_PATH, "utf8");
    expect(parseUnitLooks(text, "unit-looks.json").same).toEqual(same);
    const looks = readUnitLooks();
    for (const [key, other] of readSameUnitLooks()) expect(looks.get(key), key).toEqual(raw.units[other]);
  });

  it("refuses a look said to be the same as one there isn't, or that has its own", () => {
    const bad = (same: Record<string, string>) => () => parseUnitLooks(JSON.stringify({ about: "x", units: { Zergling: look, Roach: look }, same }), "bad.json");
    expect(bad({ Swarmling: "Nobody" })).toThrow(/Swarmling as Nobody/);
    expect(bad({ Roach: "Zergling" })).toThrow(/Roach as Zergling/);
  });

  it("refuses a field that isn't ours, naming the unit", () => {
    expect(() => parseUnitLooks(file({ Zergling: { ...look, life: 35 } }), "bad.json")).toThrow(/bad\.json isn't a valid unit looks file: .*Zergling/s);
  });
});
