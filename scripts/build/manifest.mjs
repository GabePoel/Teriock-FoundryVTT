import fs from "fs";

import * as display from "../../src/module/static/display/_module.mjs";
import { default as manifest } from "../../system.json" with { type: "json" };
import { mergeObjects, sortObject } from "../script-utils.mjs";

/**
 * @import { DOCUMENT_OWNERSHIP_LEVELS, FILE_CATEGORIES, USER_ROLES } from "../../foundry/common/constants.mjs";
 * @import { PackageCompendiumData, PackFolderData } from "../../foundry/common/packages/_types.mjs";
 */

/**
 * @typedef {Pick<PackFolderData, "color" | "name">} FolderData
 * @typedef {Partial<Record<keyof typeof USER_ROLES, keyof typeof DOCUMENT_OWNERSHIP_LEVELS>>} OwnershipData
 */

/**
 * @typedef SanitizationData
 * @property {Record<string, (keyof typeof FILE_CATEGORIES)[]>} [filePathFields]
 * @property {string[]} [htmlFields]
 */

/**
 * @typedef PackFlags
 * @property {object} teriock Custom flags used by the game system.
 * @property {boolean} [teriock.developer] Only show this pack in developer mode.
 * @property {string} teriock.icon Custom icon for the pack.
 * @property {string} [teriock.tooltip] Custom tooltip for the pack.
 */

/**
 * @typedef PackData
 * @property {string} banner
 * @property {PackFlags} flags
 * @property {FolderData} folder
 * @property {OwnershipData} [ownership]
 */

/**
 * @typedef {PackageCompendiumData & Omit<PackData, "folder">} CompendiumData
 */

// Compendium Pack Folders
// =======================

/** @satisfies {Record<string, FolderData>} */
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

/** @satisfies {Record<string, (keyof typeof FILE_CATEGORIES)[]>} */
const FILES = { img: ["IMAGE"], media: ["IMAGE", "VIDEO"] };

// Mixin Pieces
// ------------

/** @satisfies {Record<string, SanitizationData>} */
const MIXINS = {
  adjustable: { htmlFields: ["improvement", "limitation"] },
  advanceable: { htmlFields: ["advancements.*.description"] },
  affinable: { filePathFields: { "affinities.*.img": FILES.img } },
  associations: { filePathFields: { "associations.*.cards.*.img": FILES.media } },
  gmNotes: { htmlFields: ["gmNotes"] },
  morph: { filePathFields: { "morph.img": FILES.media, "morph.ringImg": FILES.img } },
  thumbnail: { filePathFields: { img: FILES.img } },
};

// Merged Pieces
// -------------

/** @satisfies {Record<string, SanitizationData>} */
const MERGED = {
  applicable: mergeObjects(MIXINS.affinable, MIXINS.gmNotes),
  item: mergeObjects(MIXINS.advanceable, MIXINS.gmNotes, { htmlFields: ["description"] }),
  makesEffect: mergeObjects(MIXINS.affinable, {
    filePathFields: { "automations.*.img": FILES.media, "automations.*.ringImg": FILES.img },
    htmlFields: ["automations.*.description"],
  }),
  message: {
    filePathFields: {
      img: FILES.media,
      "panels.*.associations.*.cards.*.img": FILES.media,
      "panels.*.img": FILES.media,
      "targets.*.img": FILES.media,
    },
    htmlFields: ["panels.*.blocks.*.text"],
  },
  parent: mergeObjects(MIXINS.gmNotes, { htmlFields: ["description"] }),
};

// Define Document Types
// ---------------------

/** @satisfies {Record<string, Record<string, SanitizationData>>} */
const DOCUMENT_TYPES = {
  ActiveEffect: {
    ability: mergeObjects(MIXINS.adjustable, MIXINS.advanceable, MIXINS.gmNotes, MERGED.makesEffect),
    attunement: MIXINS.gmNotes,
    condition: mergeObjects(MERGED.applicable, MIXINS.morph),
    consequence: mergeObjects(MERGED.applicable, MIXINS.associations, MIXINS.morph),
    cover: {},
    fluency: MIXINS.gmNotes,
    hack: MERGED.applicable,
    holiday: mergeObjects(MERGED.applicable, MIXINS.morph),
    imbuement: MERGED.applicable,
    insanity: MERGED.applicable,
    property: mergeObjects(MIXINS.adjustable, MIXINS.advanceable, MERGED.applicable),
    resource: mergeObjects(MIXINS.advanceable, MIXINS.gmNotes),
  },
  Actor: {
    creature: MERGED.parent,
    environment: MERGED.parent,
    inventory: MERGED.parent,
    npc: MERGED.parent,
    party: MERGED.parent,
    pc: MERGED.parent,
  },
  Card: { stone: {} },
  ChatMessage: { interactive: MERGED.message, shared: MERGED.message, triggered: MERGED.message },
  CombatantGroup: { commanded: {}, mob: {} },
  Item: {
    archetype: MERGED.item,
    backstory: MERGED.item,
    blessing: MERGED.item,
    body: mergeObjects(MIXINS.affinable, MERGED.item),
    curse: MERGED.item,
    equipment: mergeObjects(MIXINS.affinable, MERGED.item, { htmlFields: ["identification.description"] }),
    familiar: MERGED.item,
    mount: MERGED.item,
    pact: MERGED.item,
    power: MERGED.item,
    rank: MERGED.item,
    scar: MERGED.item,
    sorcery: MERGED.item,
    species: mergeObjects(MERGED.item, MIXINS.morph),
  },
  JournalEntryPage: {
    class: MIXINS.thumbnail,
    harm: mergeObjects(MIXINS.gmNotes, MIXINS.thumbnail, MERGED.makesEffect),
    rule: MIXINS.thumbnail,
    specialization: MIXINS.thumbnail,
    table: {},
  },
  RegionBehavior: { difficultTerrain: {}, setTerrain: {}, suppress: {} },
};

// Compendium Packs
// ================

/** @satisfies {Record<string, OwnershipData>} */
const OWNERSHIP = {
  limited: { ASSISTANT: "OWNER", PLAYER: "LIMITED", TRUSTED: "OBSERVER" },
  public: { ASSISTANT: "OWNER", PLAYER: "OBSERVER", TRUSTED: "OBSERVER" },
  restricted: { ASSISTANT: "OWNER", PLAYER: "NONE", TRUSTED: "NONE" },
};

/**
 * These are grouped by document because I find it convenient.
 * @satisfies {Partial<Record<PackageCompendiumData["type"], Record<string, PackData>>>}
 */
const PACKS = {
  ActiveEffect: {
    abilities: {
      banner: display.thumbnails.manifest.ability.illusiveCasting,
      flags: { teriock: { icon: display.icons.manifest.document.ability } },
      folder: FOLDERS.coreContent,
    },
    applicableEffects: {
      banner: display.thumbnails.manifest.ability.cureIllness,
      flags: { teriock: { icon: display.icons.manifest.document.effect } },
      folder: FOLDERS.systemContent,
      ownership: OWNERSHIP.public,
    },
    properties: {
      banner: display.thumbnails.manifest.property.legendary,
      flags: { teriock: { icon: display.icons.manifest.document.property } },
      folder: FOLDERS.coreContent,
    },
    templateEffects: {
      banner: display.thumbnails.manifest.ability.necromancyMagicLore,
      flags: { teriock: { developer: true, icon: display.icons.manifest.packs.templateEffects } },
      folder: FOLDERS.systemContent,
      ownership: OWNERSHIP.limited,
    },
  },
  Actor: {
    creatures: {
      banner: display.thumbnails.manifest.creature.smallAirElemental,
      flags: { teriock: { icon: display.icons.manifest.document.creature } },
      folder: FOLDERS.premadeContent,
      ownership: OWNERSHIP.limited,
    },
  },
  Cards: {
    deathBags: {
      banner: display.thumbnails.manifest.core.deathBag,
      flags: { teriock: { icon: display.icons.manifest.execution.deathBag } },
      folder: FOLDERS.coreUtilities,
      ownership: OWNERSHIP.restricted,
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
    magicItems: {
      banner: display.thumbnails.manifest.consumable.illusionVial,
      flags: { teriock: { icon: display.icons.manifest.packs.magicItems } },
      folder: FOLDERS.premadeContent,
      ownership: OWNERSHIP.limited,
    },
    powers: {
      banner: display.thumbnails.manifest.ability.boulderThrowing,
      flags: { teriock: { icon: display.icons.manifest.document.power } },
      folder: FOLDERS.characterCreation,
    },
    species: {
      banner: display.thumbnails.manifest.power.species,
      flags: { teriock: { icon: display.icons.manifest.document.species } },
      folder: FOLDERS.coreContent,
    },
    templateItems: {
      banner: display.thumbnails.manifest.equipment.wheel,
      flags: { teriock: { developer: true, icon: display.icons.manifest.packs.templateItems } },
      folder: FOLDERS.systemContent,
      ownership: OWNERSHIP.limited,
    },
  },
  JournalEntry: {
    rules: {
      banner: display.thumbnails.manifest.power.learnedElderSorceries,
      flags: { teriock: { icon: display.icons.manifest.ability.scroll } },
      folder: FOLDERS.referenceMaterial,
    },
    templateJournals: {
      banner: display.thumbnails.manifest.core.alternateRules,
      flags: { teriock: { developer: true, icon: display.icons.manifest.document.alternate } },
      folder: FOLDERS.systemContent,
      ownership: OWNERSHIP.restricted,
    },
  },
  Macro: {
    developmentMacros: {
      banner: display.thumbnails.manifest.ability.constructMind,
      flags: { teriock: { developer: true, icon: display.icons.manifest.ui.developer } },
      folder: FOLDERS.coreUtilities,
      ownership: OWNERSHIP.restricted,
    },
    gameMasterMacros: {
      banner: display.thumbnails.manifest.property.involved,
      flags: { teriock: { icon: display.icons.manifest.packs.gameMasterMacros } },
      folder: FOLDERS.coreUtilities,
      ownership: OWNERSHIP.restricted,
    },
    playerMacros: {
      banner: display.thumbnails.manifest.ability.distortionField,
      flags: { teriock: { icon: display.icons.manifest.packs.playerMacros } },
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
      ownership: OWNERSHIP.restricted,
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
      const flags = { teriock: { tooltip: `TERIOCK.COMPENDIUM.PACKS.${name}.tooltip` } };
      const label = `TERIOCK.COMPENDIUM.PACKS.${name}.label`;
      return mergeObjects({ flags, label, name, type }, { ownership: OWNERSHIP.public, ...data });
    })
  ).sort((a, b) => a.name.localeCompare(b.name)),
});

await fs.promises.writeFile("system.json", JSON.stringify(sortObject(manifest), null, 2));
