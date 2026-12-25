// Reading the game's facts about units from made-up packages shaped like SC2GameData's.
import { describe, expect, it } from "vitest";

import { extractUnitFacts, fetchUnitData, type UnitPackage } from "../src/catalog/extract-units.js";

const unit = (id: string, fields: string, parent = "") => `    <CUnit id="${id}"${parent ? ` parent="${parent}"` : ""}>\n${fields.split("\n").map((line) => `        ${line.trim()}`).join("\n")}\n    </CUnit>\n`;
const weapon = (id: string, filters: string, more = "") => `    <CWeaponLegacy id="${id}">\n        <TargetFilters value="${filters}"/>\n        ${more}\n    </CWeaponLegacy>\n`;

const PACKAGES: UnitPackage[] = [
  {
    name: "mods/liberty.sc2mod",
    unitData:
      unit("Tank", `<Race value="Terr"/>\n<PlaneArray index="Ground" value="1"/>\n<AbilArray Link="stop"/>\n<AbilArray Link="move"/>\n<AbilArray Link="SiegeMode"/>\n<Speed value="2.25"/>\n<CardLayouts>\n<LayoutButtons Face="Move" Type="AbilCmd" AbilCmd="move,Move"/>\n<LayoutButtons Face="Siege" Type="AbilCmd" AbilCmd="SiegeMode,Execute"/>\n<LayoutButtons Face="Cancel" Type="AbilCmd" AbilCmd="SiegeMode,Cancel"/>\n<LayoutButtons Face="Gone" Type="AbilCmd" AbilCmd="TakenAway,Execute"/>\n</CardLayouts>\n<WeaponArray Link="Gun"/>\n<EditorCategories value="ObjectType:Unit,ObjectFamily:Melee"/>`) +
      unit("TankSieged", `<Race value="Terr"/>\n<Name value="Unit/Name/Tank"/>\n<LeaderAlias value="Tank"/>\n<PlaneArray index="Ground" value="1"/>\n<WeaponArray Link="Gun"/>`) +
      unit("Brute", `<Race value="Zerg"/>\n<PlaneArray index="Ground" value="1"/>\n<WeaponArray Link="Blades"/>\n<WeaponArray Link="Gun"/>`) +
      unit("Watcher", `<Race value="Prot"/>\n<PlaneArray index="Air" value="1"/>\n<FlagArray index="Cloaked" value="1"/>\n<BehaviorArray Link="Detector11"/>\n<!--\n<WeaponArray Link="Gun"/>\n-->`) +
      unit("Depot", `<Race value="Terr"/>\n<PlaneArray index="Ground" value="1"/>\n<EditorCategories value="ObjectType:Structure,ObjectFamily:Melee"/>`),
    weaponData: weapon("Gun", "Visible;Missile,Dead") + weapon("Blades", "Ground,Visible;Structure", `<Options index="Melee" value="1"/>`),
    gameStrings: "Unit/Name/Tank=Tank\r\nButton/Name/Siege=Siege Mode\r\nAbil/Name/SiegeMode=internal label\r\nButton/Name/Cancel=Cancel\r\nButton/Name/Move=Move\r\nButton/Name/Gone=Gone\r\nSkin/Name/TankJunker=Scrappers\r\nUnit/Name/Brute=Brute",
  },
  { name: "mods/swarm.sc2mod", unitData: unit("Brute", `<WeaponArray index="1" Link=""/>`) },
  {
    name: "mods/starcoop/starcoop.sc2mod",
    unitData: unit("Watcher", `<WeaponArray Link="Gun"/>`) + unit("ChiefBase", `<Race value="PZrg"/>\n<EditorCategories value="ObjectType:Hero"/>\n<PlaneArray index="Ground" value="1"/>\n<WeaponArray Link="Blades"/>`) + unit("Chief", `<Name value="Unit/Name/Chief"/>`, "ChiefBase"),
    gameStrings: `Unit/Name/Chief=<c val="ff0000">Chief</c>`,
  },
];

const factsOf = (key: string) => extractUnitFacts(PACKAGES, [key]).get(key);

describe("a unit's facts", () => {
  it("are its name, race, kind, what it attacks and its own abilities", () => {
    expect(factsOf("Tank")).toEqual({ unit: "Tank", name: "Tank", kind: "army", race: "terran", moves: "ground", immobile: false, attacks: ["ground", "air"], reach: "ranged", traits: [], abilities: ["Siege Mode"], home: "mods/liberty.sc2mod" });
    expect(factsOf("Depot")).toMatchObject({ kind: "structure", attacks: [], name: "Depot" });
    expect(factsOf("Depot")).not.toHaveProperty("reach");
  });

  it("put a Form under its Unit, and name a Skin", () => {
    expect(factsOf("TankSieged")).toMatchObject({ unit: "Tank", name: "Tank", immobile: true });
    expect(factsOf("TankSieged.TankJunker")).toMatchObject({ unit: "Tank", skinName: "Scrappers" });
  });

  it("tell a Form by its id or our list, and a version of a unit isn't one", () => {
    const more: UnitPackage[] = [{ name: "mods/liberty.sc2mod", unitData: ["Tosh", "Spectre", "Gateway", "WarpGate", "Lurker", "ImpalerBurrowed", "Orphan"].map((id) => unit(id, { Tosh: `<LeaderAlias value="Spectre"/>`, ImpalerBurrowed: `<LeaderAlias value="Lurker"/>` }[id] ?? `<Race value="Terr"/>`)).join("") + unit("AloneBurrowed", `<Race value="Zerg"/>`) }];
    const unitOf = (id: string) => extractUnitFacts(more, [id]).get(id)?.unit;
    expect(unitOf("Tosh")).toBe("Tosh");
    expect(unitOf("WarpGate")).toBe("Gateway");
    expect(unitOf("ImpalerBurrowed")).toBe("Lurker");
    expect(unitOf("AloneBurrowed")).toBe("AloneBurrowed");
  });

  it("follow a later melee package that takes a weapon away", () => {
    expect(factsOf("Brute")).toMatchObject({ attacks: ["ground"], reach: "melee" });
  });

  it("leave out what another campaign or co-op changes, and commented-out fields", () => {
    expect(factsOf("Watcher")).toMatchObject({ moves: "air", attacks: [], traits: ["detector", "cloaked"], home: "mods/liberty.sc2mod" });
  });

  it("come through a parent, with the text's markup taken out", () => {
    expect(factsOf("Chief")).toMatchObject({ name: "Chief", kind: "hero", race: "zerg", attacks: ["ground"], reach: "melee", home: "mods/starcoop/starcoop.sc2mod" });
  });

  it("are refused for units no package defines, naming them", () => {
    expect(() => extractUnitFacts(PACKAGES, ["Tank", "Nope", "Nada.Skin"])).toThrow("No package defines these units: Nope, Nada");
  });
});

describe("fetching the packages", () => {
  it("reads the files a package's GameData.xml includes as part of its units and weapons", async () => {
    const files: Record<string, string> = {
      "GameData.xml": `<Includes>\n<Catalog path="GameData/Commanders/One.xml"/>\n<!-- <Catalog path="GameData/Gone.xml"/> -->\n</Includes>`,
      "GameData/Commanders/One.xml": unit("Chief", `<Race value="Terr"/>\n<WeaponArray Link="Fist"/>`) + weapon("Fist", "Ground,Visible;Missile"),
    };
    const fetch = (async (url: string | URL | Request) => {
      const text = files[String(url).split("mods/a.sc2mod/base.sc2data/")[1] ?? ""];
      return text === undefined ? new Response("", { status: 404 }) : new Response(text);
    }) as typeof globalThis.fetch;
    const packages = await fetchUnitData({ fetch, packages: ["mods/a.sc2mod"] });
    expect(extractUnitFacts(packages, ["Chief"]).get("Chief")).toMatchObject({ race: "terran", attacks: ["ground"], home: "mods/a.sc2mod" });
  });

  it("leaves out a missing file and throws on any other failure, naming the file", async () => {
    const answer = (status: number) => (async (url: string | URL | Request) => (String(url).includes("WeaponData") ? new Response("", { status }) : new Response("text"))) as typeof fetch;
    expect(await fetchUnitData({ fetch: answer(404), packages: ["mods/a.sc2mod"] })).toEqual([{ name: "mods/a.sc2mod", unitData: "text", gameStrings: "text" }]);
    await expect(fetchUnitData({ fetch: answer(500), packages: ["mods/a.sc2mod"] })).rejects.toThrow("mods/a.sc2mod/base.sc2data/GameData/WeaponData.xml: HTTP 500");
  });
});
