// Made-up looks and facts of a tank with a Skin and a Form, a pack animal and a gold warship.
import type { UnitFacts } from "@team-antioch/sc2-asset-catalog/catalog/extract-units.js";
import type { UnitLook } from "@team-antioch/sc2-asset-catalog/catalog/unit-looks.js";

import { type UnitCard, unitCards } from "../src/cards.ts";

const look = (body: UnitLook["body"], text: string, facets: string[], more: Partial<UnitLook> = {}): UnitLook => ({ body, look: text, colors: ["grey"], size: "large", death: "Blows apart.", facets, suits: ["patrol"], confidence: "high", problems: [], ...more });
const facts = (unit: string, name: string, more: Partial<UnitFacts> = {}): UnitFacts => ({ unit, name, kind: "army", race: "terran", moves: "ground", immobile: false, attacks: ["ground"], reach: "ranged", traits: [], abilities: [], home: "mods/liberty.sc2mod", ...more });

export const LOOKS = new Map<string, UnitLook>([
  ["Tank", look("vehicle", "A heavy armoured tank on tracks with a low turret.", ["tank", "tracks", "cannon"])],
  ["Tank.TankJunker", look("vehicle", "A tank patched together from rusty scrap.", ["scrap", "rusty", "tank"], { colors: ["tan"] })],
  ["TankSieged", look("vehicle", "A tank braced on feet with a long raised cannon.", ["deployed", "artillery", "tank"])],
  ["Hound", look("beast", "A small green animal with a fan crest.", ["lizard", "crest"], { colors: ["green"], size: "small", suits: ["wild pack"] })],
  ["Ark", look("ship", "A long smooth golden warship with curved plates.", ["warship", "curved"], { colors: ["gold"], size: "huge" })],
]);

export const FACTS = new Map<string, UnitFacts>([
  ["Tank", facts("Tank", "Siege Tank", { abilities: ["Siege Mode"] })],
  ["Tank.TankJunker", facts("Tank", "Siege Tank", { skinName: "Junker" })],
  ["TankSieged", facts("Tank", "Siege Tank (Sieged)")],
  ["Hound", facts("Hound", "Hound", { race: "zerg", reach: "melee" })],
  ["Ark", facts("Ark", "Ark", { race: "protoss", moves: "air", attacks: ["ground", "air"], traits: ["detector"], kind: "hero" })],
]);

export const CARDS: UnitCard[] = unitCards(FACTS, LOOKS);
export const cardOf = (id: string): UnitCard => CARDS.find((card) => card.id === id)!;
