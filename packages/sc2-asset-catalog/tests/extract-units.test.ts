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

  const inPackage = (name: string, unitData: string, more: Partial<UnitPackage> = {}): UnitPackage => ({ name, unitData, ...more });
  const only = (packages: UnitPackage[], id: string) => extractUnitFacts(packages, [id]).get(id);

  it("take a weapon from the package that has it, the unit's own for ##id##, and pass over one no package has", () => {
    const packages = [
      inPackage("campaigns/void.sc2campaign", "", { weaponData: weapon("Scythe", "Ground,Visible;Missile", `<Options index="Melee" value="1"/>`) }),
      inPackage("mods/starcoop/starcoop.sc2mod", unit("Borrower", `<WeaponArray Link="Scythe"/>\n<WeaponArray Link="Nowhere"/>`) + unit("Base", `<WeaponArray Link="##id##"/>`) + unit("Sniper", `<Race value="Terr"/>`, "Base") + unit("Healer", `<Race value="Terr"/>`, "Base"), { weaponData: weapon("Sniper", "Air,Visible;Missile") }),
    ];
    expect(only(packages, "Borrower")).toMatchObject({ attacks: ["ground"], reach: "melee" });
    expect(only(packages, "Sniper")).toMatchObject({ attacks: ["air"], reach: "ranged" });
    expect(only(packages, "Healer")).toMatchObject({ attacks: [] });
  });

  it("arm Nova with the rifle her behaviors give her", () => {
    const packages = [inPackage("campaigns/void.sc2campaign", unit("NovaHero", `<WeaponArray Link="NovaHero"/>`), { weaponData: weapon("NovaWeaponCanisterRifle", "Visible;Missile") })];
    expect(only(packages, "NovaHero")).toMatchObject({ attacks: ["ground", "air"], reach: "ranged" });
  });

  it("leave out a plane a weapon refuses, and a weapon both off and hidden", () => {
    const packages = [
      inPackage("mods/liberty.sc2mod", unit("Digger", `<WeaponArray Link="Low"/>\n<WeaponArray Link="Passenger"/>`) + unit("Bomb", `<WeaponArray Link="Fuse"/>`), {
        weaponData: weapon("Low", "Visible;Air,Missile") + weapon("Passenger", "Air,Visible;Missile", `<Options index="Disabled" value="1"/>\n        <Options index="Hidden" value="1"/>`) + weapon("Fuse", "Ground,Visible;Missile", `<Options index="Disabled" value="1"/>`),
      }),
    ];
    expect(only(packages, "Digger")).toMatchObject({ attacks: ["ground"] });
    expect(only(packages, "Bomb")).toMatchObject({ attacks: ["ground"] });
  });

  it("know the behaviors that always detect or cloak, and not one that waits for an upgrade", () => {
    const packages = [inPackage("mods/liberty.sc2mod", unit("Eye", `<BehaviorArray Link="Detector16.5"/>`) + unit("Shade", `<BehaviorArray Link="PermanentlyCloaked"/>`) + unit("Later", `<BehaviorArray Link="HHWraithPermanentCloak"/>\n<BehaviorArray Link="TychusSquadDetector"/>`))];
    expect(only(packages, "Eye")?.traits).toEqual(["detector"]);
    expect(only(packages, "Shade")?.traits).toEqual(["cloaked"]);
    expect(only(packages, "Later")?.traits).toEqual([]);
  });

  it("name a unit with no name of its own by its parent, or the Unit it is a Form of", () => {
    const packages = [inPackage("mods/liberty.sc2mod", unit("Lab", `<Race value="Terr"/>`) + unit("BarracksLab", `<Speed value="0"/>`, "Lab") + unit("Truck", `<Race value="Terr"/>`) + unit("TruckFlying", `<Race value="Terr"/>`), { gameStrings: "Unit/Name/Lab=Tech Lab\nUnit/Name/Truck=Artifact Truck" })];
    expect(only(packages, "BarracksLab")?.name).toBe("Tech Lab");
    expect(only(packages, "TruckFlying")?.name).toBe("Artifact Truck");
  });

  it("follow the changes to a command card: a button replaced, taken away, or written as elements", () => {
    const button = (face: string, more = "") => `<LayoutButtons ${more}Face="${face}" Type="AbilCmd" AbilCmd="${face},Execute"/>`;
    const abilities = ["Fly", "Dig", "Hide", "Sing"].map((id) => `<AbilArray Link="${id}"/>`).join("\n");
    const packages = [
      inPackage("mods/liberty.sc2mod", unit("Bird", `${abilities}\n<CardLayouts>\n${button("Fly")}\n${button("Dig")}\n</CardLayouts>`) + unit("Mole", `<CardLayouts index="0">\n<LayoutButtons index="0" removed="1"/>\n${button("Hide", 'index="1" ')}\n<LayoutButtons>\n<Face value="Sing"/>\n<Type value="AbilCmd"/>\n<AbilCmd value="Sing,Execute"/>\n</LayoutButtons>\n</CardLayouts>`, "Bird"), {
        gameStrings: ["Fly", "Dig", "Hide", "Sing"].map((id) => `Button/Name/${id}=${id}`).join("\n"),
      }),
    ];
    expect(only(packages, "Bird")?.abilities).toEqual(["Fly", "Dig"]);
    expect(only(packages, "Mole")?.abilities).toEqual(["Hide", "Sing"]);
  });

  it("are refused for units no package defines, naming each once", () => {
    expect(() => extractUnitFacts(PACKAGES, ["Tank", "Nope", "Nope.Skin", "Nada.Skin"])).toThrow("No package defines these units: Nope, Nada");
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
