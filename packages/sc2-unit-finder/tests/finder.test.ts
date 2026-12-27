// The Unit Finder with a fake embeddings model: its cards, keyword search, tags, the one result per
// unit, and the Jev request its wording makes. No call reaches Jev.
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { jevRequest } from "@team-antioch/sc2-finder-kit/jev-ranker.js";
import { orderByFit } from "@team-antioch/sc2-finder-kit/ranker.js";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { fakeEmbedder } from "../../sc2-finder-kit/tests/fake-embedder.ts";
import { bestPerUnit, cardTexts, unitCards } from "../src/cards.ts";
import { openUnitFinder, type UnitFinder, unitVectorCacheFile } from "../src/finder.ts";
import { askWords, keywordSearch, tagMatches } from "../src/narrow.ts";
import { JEV_WORDING, LEVELS } from "../src/wording.ts";
import { cardOf, CARDS, FACTS, LOOKS } from "./fixtures.ts";

const ids = (cards: readonly { readonly id: string }[]) => cards.map(({ id }) => id);

describe("a card", () => {
  it("says what the look and the game's facts say, and names the Unit, Form and Skin", () => {
    expect(cardOf("Tank.TankJunker")).toMatchObject({ unit: "Tank", form: "Tank", skin: "TankJunker", name: "Siege Tank" });
    expect(cardOf("TankSieged")).toMatchObject({ unit: "Tank", form: "TankSieged" });
    expect(cardOf("Tank.TankJunker").text).toMatch(/^Siege Tank, Junker Skin \(terran unit, vehicle\)\n/);
    expect(cardOf("Ark").text).toContain("Flies. Attacks ground and air units, ranged. Traits: detector.");
  });

  it("says a unit has no weapon only when it wasn't filmed attacking", () => {
    const unarmed = { ...cardOf("Tank").facts, attacks: [] };
    expect(cardTexts(cardOf("Tank").look, unarmed).text).toContain("Has no weapon.");
    expect(cardTexts({ ...cardOf("Tank").look, attack: "Fires a thin beam." }, unarmed).text).not.toContain("Has no weapon.");
  });

  it("is embedded without its name or abilities", () => {
    expect(cardOf("Tank").text).toContain("Siege Mode");
    expect(cardOf("Tank").embedText).not.toMatch(/siege/i);
  });

  it("is refused for a look with no facts, naming it", () => {
    expect(() => unitCards(new Map([...FACTS].filter(([key]) => key !== "Hound")), LOOKS)).toThrow("No facts for these unit looks: Hound");
  });
});

describe("the keyword search", () => {
  it("finds a unit by its name, Skin, ability or look, most words first", () => {
    expect(ids(keywordSearch(CARDS, "junker siege tanks"))[0]).toBe("Tank.TankJunker");
    expect(ids(keywordSearch(CARDS, "siege mode"))[0]).toBe("Tank");
    expect(ids(keywordSearch(CARDS, "a flying unit"))).toEqual(["Ark"]);
    expect(keywordSearch(CARDS, "a unit")).toEqual([]);
  });
});

describe("an ask's words", () => {
  it("are the same for a word and its plural", () => {
    for (const [one, many] of [["tank", "tanks"], ["spike", "spikes"], ["vehicle", "vehicles"], ["eye", "eyes"], ["mine", "mines"], ["box", "boxes"], ["body", "bodies"], ["glass", "glasses"], ["tree", "trees"]]) expect(askWords(many!), many).toEqual(askWords(one!));
  });

  it("find a card either way", () => {
    expect(ids(keywordSearch(CARDS, "vehicles"))).toEqual(ids(keywordSearch(CARDS, "vehicle")));
    expect(ids(keywordSearch(CARDS, "plate"))).toEqual(["Ark"]);
  });
});

describe("tags", () => {
  it("match kind, race, body, colour and facet, any of several values", () => {
    expect(tagMatches(cardOf("Ark"), { facet: "race", value: "Terran, Protoss" })).toBe(true);
    expect(tagMatches(cardOf("Ark"), { facet: "kind", value: "army" })).toBe(false);
    expect(tagMatches(cardOf("Hound"), { facet: "colour", value: "green" })).toBe(true);
    expect(tagMatches(cardOf("Hound"), { facet: "nonsense", value: "green" })).toBe(false);
  });
});

describe("one result per unit", () => {
  it("keeps each unit's best-graded look, in the graded order", () => {
    const found = CARDS.map((card) => ({ id: card.id, card }));
    const levels: Record<string, number> = { Tank: 1, "Tank.TankJunker": 2.8, TankSieged: 1.5, Hound: 0.2, Ark: 2 };
    const ranked = orderByFit(found, new Map(found.map(({ id }) => [id, { level: levels[id]! }])));
    expect(ids(bestPerUnit(ranked))).toEqual(["Tank.TankJunker", "Ark", "Hound"]);
  });
});

describe("the finder", () => {
  let dir: string;
  let finder: UnitFinder;
  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "unit-finder-"));
    finder = await openUnitFinder({ cards: CARDS, embedder: fakeEmbedder("fake-model", { corroded: "rusty" }), cacheFile: path.join(dir, "vectors.bin") });
  });
  afterEach(async () => {
    finder.close();
    await rm(dir, { recursive: true, force: true });
  });

  it("finds a look by its meaning, with no word of the ask in it", async () => {
    const [first] = (await finder.narrow("corroded")).candidates;
    expect(first).toMatchObject({ id: "Tank.TankJunker", embeddings: 1 });
    expect(first!.keyword).toBeUndefined();
  });

  it("keeps only what every pinned tag matches: the chips combine", async () => {
    const pinned = (facet: string, value: string) => ({ facet, value, pinned: true });
    const race = await finder.narrow("warship tank", { tags: [pinned("race", "terran, protoss")] });
    expect(new Set(ids(race.candidates))).toEqual(new Set(["Tank", "Tank.TankJunker", "TankSieged", "Ark"]));
    const both = await finder.narrow("warship tank", { tags: [pinned("race", "terran, protoss"), pinned("kind", "hero")] });
    expect(ids(both.candidates)).toEqual(["Ark"]);
  });

  it("keeps its vectors in a file of their own", () => {
    expect(path.basename(unitVectorCacheFile("Xenova/gte-small", dir))).toBe("units-vectors-Xenova_gte-small.bin");
  });
});

describe("the units' Jev wording", () => {
  it("asks one Score question per look, and says what team colour is", () => {
    const request = jevRequest({ ask: "a rusty tank", candidates: [cardOf("Tank"), cardOf("Tank.TankJunker")] }, JEV_WORDING);
    expect(request.state.about).toMatch(/Team colour is the player's own colour/);
    expect(Object.keys(request.questions)).toEqual(["c0", "c1"]);
    expect(JSON.stringify(request.questions.c1)).toContain("rusty scrap");
    expect(JSON.stringify(request.questions.c1)).toContain(LEVELS[3]);
  });
});
