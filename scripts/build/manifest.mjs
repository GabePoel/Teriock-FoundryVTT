import fs from "fs";

import * as display from "../../src/module/static/display/_module.mjs";
import { default as manifest } from "../../system.json" with { type: "json" };
import { mergeObjects, sortObject } from "../script-utils.mjs";

// Compendium Pack Folders
// =======================

const FOLDERS = {
  characterCreation: { color: display.colors.palette.blue, name: "Teriock Character Creation" },
  coreContent: { color: display.colors.palette.green, name: "Teriock Core Content" },
  coreUtilities: { color: display.colors.palette.orange, name: "Teriock Core Utilities" },
  premadeContent: { color: display.colors.palette.purple, name: "Teriock Premade Content" },
  referenceMaterial: { color: display.colors.palette.brown, name: "Teriock Reference Material" },
  systemContent: { color: display.colors.palette.grey, name: "Teriock System Content" },
};

// Document Types
// ==============

const IMG = ["IMAGE"];
const MEDIA = ["IMAGE", "VIDEO"];

// Mixin Pieces
// ------------

const ADJUSTABLE = { htmlFields: ["improvement", "limitation"] };
const AFFINABLE = { filePathFields: { "affinities.*.img": IMG } };
const APPEARANCE = { htmlFields: ["appearance"] };
const ASSOCIATIONS = { filePathFields: { "associations.*.cards.*.img": MEDIA } };
const BLOCKS = { htmlFields: ["blocks.*.text"] };
const THUMBNAIL = { filePathFields: { img: IMG } };
const INSTRUCTIONS = { htmlFields: ["gmNotes", "instructions"] };
const MORPH = { filePathFields: { "morph.img": MEDIA, "morph.ringImg": IMG } };
const NOTES = { htmlFields: ["notes"] };

// Merged Pieces
// -------------

const BASE_ITEM = mergeObjects(INSTRUCTIONS, { htmlFields: ["description", "flaws"] });
const BASE_MESSAGE = {
  filePathFields: {
    img: MEDIA,
    "panels.*.associations.*.cards.*.img": MEDIA,
    "panels.*.img": MEDIA,
    "targets.*.img": MEDIA,
  },
  htmlFields: ["panels.*.blocks.*.text"],
};
const BASE_PAGE = mergeObjects(INSTRUCTIONS, THUMBNAIL);
const MAKES_EFFECT = mergeObjects(AFFINABLE, {
  filePathFields: { "automations.*.img": MEDIA, "automations.*.ringImg": IMG },
  htmlFields: ["automations.*.description"],
});

// Define Document Types
// ---------------------

// TODO: At some point it might be good to change things so we don't have so many HTML fields. It's just so much.
const DOCUMENT_TYPES = {
  ActiveEffect: {
    ability: mergeObjects(ADJUSTABLE, INSTRUCTIONS, MAKES_EFFECT, {
      htmlFields: [
        "automations.*.description",
        "costs.components.*.description",
        "costs.primary.*.description",
        "elderSorceryIncant",
        "endCondition",
        "heightened",
        "overview.*",
        "requirements",
        "results.*",
        "trigger",
      ],
    }),
    attunement: INSTRUCTIONS,
    condition: mergeObjects(AFFINABLE, MORPH),
    consequence: mergeObjects(AFFINABLE, ASSOCIATIONS, BLOCKS, MORPH),
    cover: {},
    fluency: INSTRUCTIONS,
    hack: AFFINABLE,
    holiday: mergeObjects(AFFINABLE, MORPH),
    imbuement: mergeObjects(AFFINABLE, BLOCKS),
    insanity: AFFINABLE,
    property: mergeObjects(ADJUSTABLE, INSTRUCTIONS),
    resource: INSTRUCTIONS,
  },
  Actor: { creature: NOTES, environment: NOTES, inventory: NOTES, npc: NOTES, pc: NOTES },
  Card: { stone: {} },
  ChatMessage: { interactive: BASE_MESSAGE, shared: BASE_MESSAGE, triggered: BASE_MESSAGE },
  CombatantGroup: { commanded: {}, mob: {} },
  Item: {
    archetype: BASE_ITEM,
    backstory: BASE_ITEM,
    blessing: BASE_ITEM,
    body: mergeObjects(APPEARANCE, BASE_ITEM),
    curse: BASE_ITEM,
    equipment: mergeObjects(APPEARANCE, BASE_ITEM),
    familiar: BASE_ITEM,
    mount: mergeObjects(APPEARANCE, BASE_ITEM),
    pact: BASE_ITEM,
    power: BASE_ITEM,
    rank: BASE_ITEM,
    scar: BASE_ITEM,
    sorcery: BASE_ITEM,
    species: mergeObjects(APPEARANCE, BASE_ITEM, MORPH, {
      htmlFields: ["attributeIncrease", "hpIncrease", "innateRanks", "mpIncrease"],
    }),
  },
  JournalEntryPage: {
    class: BASE_PAGE,
    damage: mergeObjects(BASE_PAGE, MAKES_EFFECT),
    drain: mergeObjects(BASE_PAGE, MAKES_EFFECT),
    faction: BASE_PAGE,
    rule: BASE_PAGE,
    style: BASE_PAGE,
    table: {},
  },
  RegionBehavior: { difficultTerrain: {}, setTerrain: {}, suppress: {} },
};

// Compendium Packs
// ================

const PUBLIC = { ASSISTANT: "OWNER", PLAYER: "OBSERVER", TRUSTED: "OBSERVER" };
const LIMITED = { ASSISTANT: "OWNER", PLAYER: "LIMITED", TRUSTED: "OBSERVER" };
const GM = { ASSISTANT: "OWNER", PLAYER: "NONE", TRUSTED: "NONE" };

/** These are grouped by document because I find it convenient. */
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
      ownership: LIMITED,
    },
  },
  Actor: {
    creatures: {
      banner: display.thumbnails.manifest.creature.smallAirElemental,
      flags: { teriock: { icon: display.icons.manifest.document.creature } },
      folder: FOLDERS.premadeContent,
      ownership: LIMITED,
    },
  },
  Cards: {
    stacks: {
      banner: display.thumbnails.manifest.core.deathBag,
      flags: { teriock: { icon: display.icons.manifest.execution.deathBag } },
      folder: FOLDERS.coreUtilities,
      ownership: GM,
    },
  },
  Item: {
    backstories: {
      banner: display.thumbnails.manifest.misc.backstories,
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
      ownership: LIMITED,
    },
    magicItems: {
      banner: display.thumbnails.manifest.consumable.illusionVial,
      flags: { teriock: { icon: display.icons.manifest.packs.magicItems } },
      folder: FOLDERS.premadeContent,
      ownership: LIMITED,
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
    development: {
      banner: display.thumbnails.manifest.ability.constructMind,
      flags: { teriock: { developer: true, icon: display.icons.manifest.ui.developer } },
      folder: FOLDERS.coreUtilities,
      ownership: GM,
    },
    maintenance: {
      banner: display.thumbnails.manifest.property.involved,
      flags: { teriock: { icon: display.icons.manifest.packs.maintenance } },
      folder: FOLDERS.coreUtilities,
      ownership: GM,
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
      ownership: GM,
    },
  },
};

// Build Manifest
// ==============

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
      return mergeObjects({ flags, label, name, type }, { ownership: PUBLIC, ...data });
    })
  ).sort((a, b) => a.name.localeCompare(b.name)),
});

await fs.promises.writeFile("system.json", JSON.stringify(sortObject(manifest), null, 2));
