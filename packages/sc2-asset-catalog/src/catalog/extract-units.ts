// The game's facts about its units (docs/adr/0008), read from SC2Mapster's SC2GameData as the doodads'
// are (docs/adr/0001): none of them ship with this package. What a unit is called, whose it is, what
// it attacks and can do, which Unit a Form belongs to, and which package brings it.
//
// A unit is read from the melee packages and the one that first defines it, its home, and no other.
// The campaigns and co-op change melee units for their own missions (co-op's Observer has an attack),
// and a mapper who places an Observer gets the melee one. The multiplayer balance mods (libertymulti,
// swarmmulti, voidmulti) aren't read either: a campaign map doesn't load them, so a High Templar has no weapon here.

import { stripXmlComments, SC2_GAME_DATA_URL } from "./extract-doodads.js";
import { unitLookKey, unitOfLookKey } from "./unit-looks.js";

/** What a unit is for. */
export const UNIT_KINDS = ["army", "hero", "structure"] as const;
export type UnitKind = (typeof UNIT_KINDS)[number];

/** Whose it is: infested and primal units are zerg; hybrids, critters and the rest are other. */
export const UNIT_RACES = ["terran", "protoss", "zerg", "other"] as const;
export type UnitRace = (typeof UNIT_RACES)[number];

/** One look's facts: a unit's, or a Form's or Skin's of it. */
export type UnitFacts = {
  /** The id of the Unit it belongs to: its own, or for a Form the unit it is a Form of. */
  readonly unit: string;
  readonly name: string;
  /** The Skin's name in the game, for a Skin. */
  readonly skinName?: string;
  readonly kind: UnitKind;
  readonly race: UnitRace;
  /** Whether it is on the ground or in the air, moving or not. */
  readonly moves: "ground" | "air";
  /** It has no speed: structures, a sieged tank, most burrowed Forms. */
  readonly immobile: boolean;
  /** What its weapons hit; empty when it has none. */
  readonly attacks: readonly ("ground" | "air")[];
  readonly reach?: "melee" | "ranged";
  /** Short words for what it can do on its own: `detector`, `cloaked`, `burrowed`. */
  readonly traits: readonly string[];
  /** Its abilities, by the names on its command card, without the ones nearly every unit has and what it trains, builds or researches. */
  readonly abilities: readonly string[];
  /** The SC2GameData package that defines it, a map's dependency. */
  readonly home: string;
};

/** The packages every map has or can have with no campaign: read for every unit. */
export const MELEE_PACKAGES = ["mods/core.sc2mod", "mods/liberty.sc2mod", "mods/swarm.sc2mod", "mods/void.sc2mod"] as const;

/** The packages that define units, in load order. */
export const UNIT_PACKAGES: readonly string[] = [
  ...MELEE_PACKAGES,
  "campaigns/liberty.sc2campaign",
  "campaigns/swarm.sc2campaign",
  "campaigns/void.sc2campaign",
  "mods/novastoryassets.sc2mod",
  "mods/starcoop/starcoop.sc2mod",
  "mods/starcoop/commanders/arcturusmengsk.sc2mod",
  "mods/starcoop/commanders/egonstetmann.sc2mod",
];

/** One package's unit and weapon data, as XML text, and its English strings (this copy of the data keeps units' names in GameStrings); it may lack any. */
export type UnitPackage = { readonly name: string; readonly unitData?: string; readonly weaponData?: string; readonly gameStrings?: string };

type Attributes = Readonly<Record<string, string>>;
/** A command card button: its text's id, and the ability and command it gives. */
type Button = { readonly face: string; readonly ability: string; readonly command: string };
/** One line of a command card: the button it puts in place `card`.`index` (the next free one without an index), or takes away; a part it leaves out stays as it was. */
type ButtonChange = Partial<Button> & { readonly card?: number; readonly index?: number; readonly removed: boolean };
type Definition = { readonly parent?: string; readonly buttons: readonly ButtonChange[]; readonly fields: readonly { readonly name: string; readonly attributes: Attributes }[] };

const attributesOf = (text: string): Attributes => Object.fromEntries([...text.matchAll(/(\w+)="([^"]*)"/g)].map(([, name = "", value = ""]) => [name, value]));

/** The changes an entry makes to its unit's command cards. A button's parts are attributes, or elements inside it. */
function readButtons(body: string): ButtonChange[] {
  let last = -1;
  return [...body.matchAll(/<CardLayouts\b([^>]*?)(?:\/>|>([\s\S]*?)<\/CardLayouts>)/g)].flatMap(([, head = "", inside = ""]) => {
    const { index: at } = attributesOf(head);
    const card = at === undefined ? ++last : (last = Number(at));
    return [...inside.matchAll(/<LayoutButtons\b([^>]*?)(?:\/>|>([\s\S]*?)<\/LayoutButtons>)/g)].map(([, attributes = "", parts = ""]): ButtonChange => {
      const nested = Object.fromEntries([...parts.matchAll(/<(\w+) value="([^"]*)"/g)].map(([, name = "", value = ""]) => [name, value]));
      const { index, removed, Face: face, AbilCmd: order } = { ...nested, ...attributesOf(attributes) };
      const [ability = "", command = ""] = (order ?? "").split(",");
      return { card, ...(index !== undefined ? { index: Number(index) } : {}), removed: removed === "1", ...(face !== undefined ? { face } : {}), ...(order !== undefined ? { ability, command } : {}) };
    });
  });
}

/** Every entry whose tag matches, by id, with its own top-level fields (8-space indent in these files) in order. */
function readDefinitions(xml: string | undefined, tag: string): Map<string, Definition> {
  const found = new Map<string, Definition>();
  for (const [, , head = "", body = ""] of stripXmlComments(xml ?? "").matchAll(new RegExp(`<(${tag})\\b([^>]*?)(?:/>|>([\\s\\S]*?)</\\1>)`, "g"))) {
    const { id, parent } = attributesOf(head);
    if (id === undefined) continue;
    const fields = [...body.matchAll(/^ {8}<(\w+)\b([^>]*?)\/?>/gm)].map(([, name = "", attributes = ""]) => ({ name, attributes: attributesOf(attributes) }));
    found.set(id, { buttons: readButtons(body), ...(parent !== undefined ? { parent } : {}), fields });
  }
  return found;
}

/** An entry as `layers` leave it: its values, its flags and its lists of links. */
type Resolved = { readonly values: Map<string, string>; readonly flags: Map<string, boolean>; readonly links: Map<string, (string | undefined)[]>; readonly cards: (Button | undefined)[][] };

const parentOf = (layers: readonly Map<string, Definition>[], id: string): string | undefined => layers.map((layer) => layer.get(id)?.parent).findLast((each) => each !== undefined);

/** An entry's parents, nearest first. */
function parentsOf(layers: readonly Map<string, Definition>[], id: string): string[] {
  const found: string[] = [];
  for (let parent = parentOf(layers, id); parent && parent !== id && !found.includes(parent); parent = parentOf(layers, parent)) found.push(parent);
  return found;
}

/** Adds an entry's parents, then each layer's definition of it, to `into`. */
function resolveInto(into: Resolved, layers: readonly Map<string, Definition>[], id: string, seen: ReadonlySet<string> = new Set()): Resolved {
  if (seen.has(id)) return into;
  const parent = parentOf(layers, id);
  if (parent) resolveInto(into, layers, parent, new Set([...seen, id]));
  for (const { card = 0, index, removed, ...parts } of layers.flatMap((layer) => layer.get(id)?.buttons ?? [])) {
    const buttons = (into.cards[card] ??= []);
    const at = index ?? buttons.length;
    buttons[at] = removed ? undefined : { ...(buttons[at] ?? { face: "", ability: "", command: "" }), ...parts };
  }
  for (const { name, attributes } of layers.flatMap((layer) => layer.get(id)?.fields ?? [])) {
    const { index, Link: link, value, removed } = attributes;
    if (index !== undefined && !/^\d+$/.test(index)) {
      into.flags.set(`${name}.${index}`, value === "1");
    } else if (link !== undefined || removed === "1") {
      const list = into.links.get(name) ?? [];
      // A later package takes a link away with removed="1" or an empty Link.
      list[index === undefined ? list.length : Number(index)] = removed === "1" ? undefined : link || undefined;
      into.links.set(name, list);
    } else if (value !== undefined) {
      into.values.set(name, value);
    }
  }
  return into;
}
const resolved = (layers: readonly Map<string, Definition>[], id: string): Resolved => resolveInto({ values: new Map(), flags: new Map(), links: new Map(), cards: [] }, layers, id);

const RACES: Readonly<Record<string, UnitRace>> = { Terr: "terran", Prot: "protoss", Zerg: "zerg", InfT: "zerg", PZrg: "zerg" };

/** What a Form's id adds to its Unit's. */
const FORM_SUFFIX = /(Burrowed|Flying|Sieged|SiegeMode|Uprooted|Lowered|Rooted|AG|AP|Phasing|Phased|Dormant|Deactivated)(?=$|_)/;
/** The Forms whose ids don't say whose they are. The data's LeaderAlias can't be used for it: it also names the unit another is a version of, as Tosh is of the Spectre. */
const FORM_OF: Readonly<Record<string, string>> = {
  ArchAngelCoopFighter: "ArchAngelCoopAssault",
  ArchAngelPnPFighter: "ArchAngelPnPAssault",
  ChangelingMarine: "Changeling",
  ChangelingMarineShield: "Changeling",
  ChangelingZealot: "Changeling",
  ChangelingZergling: "Changeling",
  ChangelingZerglingWings: "Changeling",
  HHHellionTank: "HHHellion",
  HHVikingAssault: "HHVikingFighter",
  HellbatBlackOps: "HellionBlackOps",
  HellionTank: "Hellion",
  HelsAngelAssault: "HelsAngelFighter",
  HoverHellbat: "HoverHellion",
  LocustMPFlying: "LocustMP",
  MengskVikingAssault: "MengskVikingFighter",
  TrooperMengskAA: "TrooperMengsk",
  TrooperMengskFlamethrower: "TrooperMengsk",
  TrooperMengskImproved: "TrooperMengsk",
  VikingAssault: "VikingFighter",
  VikingMengskAssault: "VikingMengskFighter",
  VoidThrasherWalker: "VoidThrasher",
  WarpGate: "Gateway",
  WarpPrismPhasingTaldarim: "WarpPrismTaldarim",
  ZaGaraBurrowed: "ZaGara",
};

/** The Unit an id is a Form of, or itself: by its id, or for a burrowed Form named otherwise, by its leader. */
function unitOfForm(id: string, leader: string | undefined, defined: (id: string) => boolean): string {
  const base = FORM_OF[id] ?? id.replace(FORM_SUFFIX, "");
  if (base !== id && defined(base)) return base;
  return id.includes("Burrow") && leader !== undefined && defined(leader) ? leader : id;
}

/** The behaviors that always detect, and always cloak: others with such names wait for an upgrade, or only show it. */
const DETECTORS = /^(Detector[\d.]*|MutatorSilentDetector11|ZeratulObserver(Sieged)?Detection)$/;
const CLOAKS = /^(PermanentlyCloaked|OracleStasisTrapCloak|VoidHighTemplarCloak)$/;

/** Abilities nearly every unit has, or that are the game's own bookkeeping: they tell units apart in nothing. */
const COMMON_ABILITIES = /^(stop\w*|move|attack\w*|que\d+\w*|burrowedStop|HoldFire\w*|BuildInProgress\w*|Warpable|ProgressRally|Rally\w*|\w*Harvest\w*|\w*(Train|Research|AddOns|Build)\d*)$/i;
/** Commands that only undo or stop another. */
const UNDOING_COMMANDS = /^(Cancel\w*|Halt|Off)$/;
/** Buttons that do so by their names, start a research or give a common order, whatever their ability is called. */
const COMMON_NAMES = /^((Cancel|Research)\b.*|Attack|Move|Stop)$/;

const PLANES = ["ground", "air"] as const;
/** Weapons no package has, by the one that stands in for it: Nova's guns come from her behaviors, the canister rifle first. */
const STANDS_FOR: Readonly<Record<string, string>> = { NovaHero: "NovaWeaponCanisterRifle" };

/** Whether a weapon's target filters take a plane: those before the ";" are needed (either plane will do when both or neither are), those after it refused. */
function hitsPlane(filters: string, plane: (typeof PLANES)[number]): boolean {
  const [needed = [], refused = []] = filters.split(";").map((part) => part.toLowerCase().split(","));
  return !refused.includes(plane) && (needed.includes(plane) || !PLANES.some((each) => needed.includes(each)));
}

/** Reads the facts of each look (`keys`, a unit's id with a Skin's after a dot). Throws naming the units no package defines. */
export function extractUnitFacts(packages: readonly UnitPackage[], keys: Iterable<string>): Map<string, UnitFacts> {
  const read = packages.map((pkg) => ({ name: pkg.name, units: readDefinitions(pkg.unitData, "CUnit\\w*"), weapons: readDefinitions(pkg.weaponData, "CWeapon\\w*") }));
  const strings = new Map<string, string>();
  for (const { gameStrings = "" } of packages) for (const [, key = "", text = ""] of gameStrings.matchAll(/^([^=\r\n]+)=([^\r\n]*)/gm)) if (!strings.has(key)) strings.set(key, text.replaceAll(/<[^>]*>/g, "").trim());

  const missing = new Set<string>();
  const facts = new Map<string, UnitFacts>();
  for (const key of keys) {
    const { unit: id, skin } = unitOfLookKey(key);
    const home = read.find(({ units }) => units.has(id))?.name;
    if (home === undefined) {
      missing.add(id);
      continue;
    }
    const layers = read.filter(({ name }) => name === home || (MELEE_PACKAGES as readonly string[]).includes(name));
    const unitLayers = layers.map(({ units }) => units);
    const { values, flags, links, cards } = resolved(unitLayers, id);
    const list = (field: string) => (links.get(field) ?? []).filter((link) => link !== undefined);

    const leader = values.get("LeaderAlias");
    const category = values.get("EditorCategories") ?? "";
    // A weapon neither its home nor melee has comes from the package that does: a campaign's units use an earlier one's.
    // `##id##` stands for the unit's own id. One that no package has is a leftover, passed over.
    const weapons = list("WeaponArray").flatMap((link) => {
      const named = link.replaceAll("##id##", id);
      const weapon = STANDS_FOR[named] ?? named;
      const own = layers.some((layer) => layer.weapons.has(weapon)) ? layers : read.filter((layer) => layer.weapons.has(weapon)).slice(0, 1);
      const found = resolved(own.map((layer) => layer.weapons), weapon);
      // One both off and hidden is another part's working, not the unit's own attack (a Medivac's sieged passenger).
      return own.length && !(found.flags.get("Options.Disabled") && found.flags.get("Options.Hidden")) ? [found] : [];
    });
    const attacks = PLANES.filter((plane) => weapons.some((weapon) => hitsPlane(weapon.values.get("TargetFilters") ?? "", plane)));
    const mover = values.get("Mover");
    // With no name of its own, it goes by its parent's (a Barracks' Tech Lab is a Tech Lab), then the one of the Unit it is a Form of.
    const unit = unitOfForm(id, leader, (each) => read.some(({ units }) => units.has(each)));
    const name = [values.get("Name"), ...[id, ...parentsOf(unitLayers, id), unit].map((each) => `Unit/Name/${each}`)].map((each) => each && strings.get(each)).find(Boolean) || id;
    const skinName = skin ? strings.get(`Skin/Name/${skin}`) : undefined;
    facts.set(unitLookKey(id, skin), {
      unit,
      name,
      ...(skinName ? { skinName } : {}),
      kind: category.includes("ObjectType:Structure") ? "structure" : category.includes("ObjectType:Hero") || flags.get("FlagArray.Hero") ? "hero" : "army",
      race: RACES[values.get("Race") ?? ""] ?? "other",
      moves: flags.get("PlaneArray.Air") && !flags.get("PlaneArray.Ground") ? "air" : "ground",
      immobile: !(Number(values.get("Speed") ?? 0) > 0),
      attacks,
      ...(attacks.length ? { reach: weapons.every((weapon) => weapon.flags.get("Options.Melee")) ? "melee" : "ranged" } : {}),
      traits: [
        ...(list("BehaviorArray").some((behavior) => DETECTORS.test(behavior)) ? ["detector"] : []),
        ...(mover === "Burrowed" || /Burrowed$/.test(id) ? ["burrowed"] : flags.get("FlagArray.Cloaked") || list("BehaviorArray").some((behavior) => CLOAKS.test(behavior)) ? ["cloaked"] : []),
      ],
      abilities: [
        ...new Set(
          cards
            .flatMap((card) => card.filter((button) => button !== undefined))
            .filter(({ ability, command }) => !COMMON_ABILITIES.test(ability) && !UNDOING_COMMANDS.test(command) && list("AbilArray").includes(ability))
            .flatMap(({ face }) => strings.get(`Button/Name/${face}`) || [])
            .filter((each) => !COMMON_NAMES.test(each)),
        ),
      ],
      home,
    });
  }
  if (missing.size) throw new Error(`No package defines these units: ${[...missing].join(", ")}`);
  return facts;
}

/** Each unit package's files from SC2GameData, in load order. A missing file is left out; any other failure throws naming it. */
export async function fetchUnitData({ fetch = globalThis.fetch, packages = UNIT_PACKAGES }: { readonly fetch?: typeof globalThis.fetch; readonly packages?: readonly string[] } = {}): Promise<UnitPackage[]> {
  const text = async (file: string): Promise<string | undefined> => {
    const response = await fetch(`${SC2_GAME_DATA_URL}/${file}`);
    if (response.status === 404) return undefined;
    if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
    return response.text();
  };
  return Promise.all(
    packages.map(async (name): Promise<UnitPackage> => {
      const data = `${name}/base.sc2data`;
      const [unitFile, weaponFile, gameStrings, includes] = await Promise.all([text(`${data}/GameData/UnitData.xml`), text(`${data}/GameData/WeaponData.xml`), text(`${name}/enus.sc2data/LocalizedData/GameStrings.txt`), text(`${data}/GameData.xml`)]);
      // A package can keep more of any catalog in files its GameData.xml includes: a co-op commander's units and weapons are in one.
      const included = await Promise.all([...stripXmlComments(includes ?? "").matchAll(/<Catalog\b[^>]*\bpath="([^"]+)"/g)].map(([, file = ""]) => text(`${data}/${file}`)));
      const joined = (own: string | undefined): string | undefined => {
        const files = [own, ...included].filter((file) => file !== undefined);
        return files.length ? files.join("\n") : undefined;
      };
      const [unitData, weaponData] = [joined(unitFile), joined(weaponFile)];
      return { name, ...(unitData !== undefined ? { unitData } : {}), ...(weaponData !== undefined ? { weaponData } : {}), ...(gameStrings !== undefined ? { gameStrings } : {}) };
    }),
  );
}
