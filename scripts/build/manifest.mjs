import fs from "fs";

import * as display from "../../src/module/static/display/_module.mjs";
import { default as manifest } from "../../system.json" with { type: "json" };
import { mergeObjects, sortObject } from "../script-utils.mjs";

const DST = "system.json";

const OWNERSHIP_PUBLIC = { ASSISTANT: "OWNER", PLAYER: "OBSERVER", TRUSTED: "OBSERVER" };
const OWNERSHIP_SECRET = { ASSISTANT: "OWNER", PLAYER: "NONE", TRUSTED: "NONE" };

const FOLDERS = {
  characterCreation: { color: display.colors.palette.blue, name: "Teriock Character Creation" },
  coreContent: { color: display.colors.palette.green, name: "Teriock Core Content" },
  coreUtilities: { color: display.colors.palette.orange, name: "Teriock Core Utilities" },
  premadeContent: { color: display.colors.palette.purple, name: "Teriock Premade Content" },
  referenceMaterial: { color: display.colors.palette.brown, name: "Teriock Reference Material" },
  systemContent: { color: display.colors.palette.grey, name: "Teriock System Content" },
};

const IMAGE = ["IMAGE"];
const AFFINITY_FILES = { "affinities.*.img": IMAGE };
const ASSOCIATION_FILES = { "associations.*.cards.*.img": IMAGE };
const MORPH_FILES = { "morph.img": IMAGE, "morph.ringImg": IMAGE };
const NOTES_HTML = ["gmNotes", "instructions"];
const ITEM_HTML = [...NOTES_HTML, "description", "flaws"];
const ACTOR = { htmlFields: ["notes"] };
const ITEM = { htmlFields: ITEM_HTML };
const APPEARANCE_ITEM = { htmlFields: [...ITEM_HTML, "appearance"] };
const MESSAGE = {
  filePathFields: { img: IMAGE, "panels.*.associations.*.cards.*.img": IMAGE, "panels.*.img": IMAGE },
  htmlFields: ["panels.*.blocks.*.text"],
};
const PAGE = { filePathFields: { img: IMAGE }, htmlFields: NOTES_HTML };
const HARM_PAGE = {
  filePathFields: { ...PAGE.filePathFields, ...AFFINITY_FILES },
  htmlFields: [...NOTES_HTML, "automations.*.description"],
};

const DOCUMENT_TYPES = {
  ActiveEffect: {
    ability: {
      filePathFields: { ...AFFINITY_FILES, "automations.*.img": IMAGE, "automations.*.ringImg": IMAGE },
      htmlFields: [
        ...NOTES_HTML,
        "automations.*.description",
        "costs.components.*.description",
        "costs.primary.*.description",
        "elderSorceryIncant",
        "endCondition",
        "heightened",
        "improvement",
        "limitation",
        "overview.*",
        "requirements",
        "results.*",
        "trigger",
      ],
    },
    attunement: { htmlFields: NOTES_HTML },
    condition: { filePathFields: { ...AFFINITY_FILES, ...MORPH_FILES } },
    consequence: {
      filePathFields: { ...AFFINITY_FILES, ...ASSOCIATION_FILES, ...MORPH_FILES },
      htmlFields: ["blocks.*.text"],
    },
    cover: {},
    fluency: { htmlFields: NOTES_HTML },
    hack: { filePathFields: AFFINITY_FILES },
    holiday: { filePathFields: { ...AFFINITY_FILES, ...MORPH_FILES } },
    imbuement: { filePathFields: AFFINITY_FILES, htmlFields: ["blocks.*.text"] },
    insanity: { filePathFields: AFFINITY_FILES },
    property: { htmlFields: [...NOTES_HTML, "improvement", "limitation"] },
    resource: { htmlFields: NOTES_HTML },
  },
  Actor: { creature: ACTOR, environment: ACTOR, inventory: ACTOR, npc: ACTOR, pc: ACTOR },
  Card: { stone: {} },
  ChatMessage: { interactive: MESSAGE, shared: MESSAGE, triggered: MESSAGE },
  CombatantGroup: { commanded: {}, mob: {} },
  Item: {
    archetype: ITEM,
    backstory: ITEM,
    blessing: ITEM,
    body: APPEARANCE_ITEM,
    curse: ITEM,
    equipment: APPEARANCE_ITEM,
    familiar: ITEM,
    mount: APPEARANCE_ITEM,
    pact: ITEM,
    power: ITEM,
    rank: ITEM,
    scar: ITEM,
    sorcery: ITEM,
    species: {
      filePathFields: MORPH_FILES,
      htmlFields: [...ITEM_HTML, "appearance", "attributeIncrease", "hpIncrease", "innateRanks", "mpIncrease"],
    },
  },
  JournalEntryPage: {
    class: PAGE,
    damage: HARM_PAGE,
    drain: HARM_PAGE,
    faction: PAGE,
    rule: PAGE,
    style: PAGE,
    table: {},
  },
  RegionBehavior: { difficultTerrain: {}, setTerrain: {}, suppress: {} },
};

/**
 * Assign pack data that needs to be synchronized here, grouped by document type.
 */
const PACKS = {
  ActiveEffect: {
    abilities: {
      banner: display.thumbnails.manifest.ability.illusiveCasting,
      flags: { teriock: { icon: display.icons.manifest.document.ability } },
      folder: FOLDERS.coreContent,
    },
    properties: {
      banner: display.thumbnails.manifest.property.legendary,
      flags: { teriock: { icon: display.icons.manifest.document.property } },
      folder: FOLDERS.coreContent,
    },
    templateEffects: {
      banner: display.thumbnails.manifest.ability.necromancyMagicLore,
      flags: { teriock: { icon: display.icons.manifest.packs.templateEffects } },
      folder: FOLDERS.systemContent,
    },
  },
  Actor: {
    creatures: {
      banner: display.thumbnails.manifest.creature.smallAirElemental,
      flags: { teriock: { icon: display.icons.manifest.document.creature } },
      folder: FOLDERS.premadeContent,
    },
  },
  Cards: {
    stacks: {
      banner: display.thumbnails.manifest.core.deathBag,
      flags: { teriock: { icon: display.icons.manifest.execution.deathBag } },
      folder: FOLDERS.coreUtilities,
    },
  },
  Item: {
    backstories: {
      banner: display.thumbnails.manifest.terrain.urban,
      flags: { teriock: { icon: display.icons.manifest.document.backstory } },
      folder: FOLDERS.characterCreation,
    },
    bodyParts: {
      banner: display.thumbnails.manifest.body.tentacle,
      flags: { teriock: { icon: display.icons.manifest.document.body } },
      folder: FOLDERS.coreContent,
    },
    classes: {
      banner: display.thumbnails.manifest.class.thief,
      flags: { teriock: { icon: display.icons.manifest.document.rank } },
      folder: FOLDERS.coreContent,
    },
    equipment: {
      banner: display.thumbnails.manifest.equipment.net,
      flags: { teriock: { icon: display.icons.manifest.document.equipment } },
      folder: FOLDERS.coreContent,
    },
    essentials: {
      banner: display.thumbnails.manifest.equipment.wheel,
      flags: { teriock: { icon: display.icons.manifest.packs.essentials } },
      folder: FOLDERS.systemContent,
    },
    magicItems: {
      banner: display.thumbnails.manifest.consumable.illusionVial,
      flags: { teriock: { icon: display.icons.manifest.packs.magicItems } },
      folder: FOLDERS.premadeContent,
    },
    powers: {
      banner: display.thumbnails.manifest.ability.cureIllness,
      flags: { teriock: { icon: display.icons.manifest.document.power } },
      folder: FOLDERS.characterCreation,
    },
    species: {
      banner: display.thumbnails.manifest.power.species,
      flags: { teriock: { icon: display.icons.manifest.document.species } },
      folder: FOLDERS.coreContent,
    },
  },
  JournalEntry: {
    rules: {
      banner: display.thumbnails.manifest.power.learnedElderSorceries,
      flags: { teriock: { icon: display.icons.manifest.ability.scroll } },
      folder: FOLDERS.referenceMaterial,
    },
  },
  Macro: {
    maintenance: {
      banner: display.thumbnails.manifest.property.involved,
      flags: { teriock: { icon: display.icons.manifest.packs.maintenance } },
      folder: FOLDERS.coreUtilities,
      ownership: OWNERSHIP_SECRET,
    },
    player: {
      banner: display.thumbnails.manifest.ability.distortionField,
      flags: { teriock: { icon: display.icons.manifest.packs.playerUtilities } },
      folder: FOLDERS.coreUtilities,
    },
  },
  RollTable: {
    tables: {
      banner: display.thumbnails.manifest.ability.compulsiveGambler,
      flags: { teriock: { icon: display.icons.manifest.document.table } },
      folder: FOLDERS.coreUtilities,
    },
  },
  Scene: {
    maps: {
      banner: display.thumbnails.manifest.equipment.map,
      flags: { teriock: { icon: display.icons.manifest.tradecraft.cartographer } },
      folder: FOLDERS.premadeContent,
      ownership: OWNERSHIP_SECRET,
    },
  },
};

Object.assign(manifest, {
  bugs: `${manifest.url}/issues`,
  documentTypes: DOCUMENT_TYPES,
  download: `${manifest.url}/releases/latest/download/release.zip`,
  manifest: `${manifest.url}/releases/latest/download/manifest.json`,
  packFolders: Object.values(FOLDERS).map(folder => ({
    ...folder,
    packs: Object.values(PACKS).flatMap(p => Object.keys(p).filter(name => p[name].folder === folder)),
    sorting: "a",
  })),
  packs: Object.entries(PACKS).flatMap(([type, packs]) =>
    Object.entries(packs).map(([name, { folder, ...data }]) => {
      if (!folder) { throw new Error(`Pack "${name}" has no folder.`); }
      const flags = { teriock: { tooltip: `TERIOCK.PACKS.${name}.tooltip` } };
      const label = `TERIOCK.PACKS.${name}.label`;
      return mergeObjects({ flags, label, name, type }, { ownership: OWNERSHIP_PUBLIC, ...data });
    })
  ).sort((a, b) => a.name.localeCompare(b.name)),
});

await fs.promises.writeFile(DST, JSON.stringify(sortObject(manifest), null, 2));
