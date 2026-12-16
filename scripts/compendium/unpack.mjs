import { extractPack } from "@foundryvtt/foundryvtt-cli";
import { promises as fs } from "fs";
import path from "path";

import "../../foundry/common/primitives/string.mjs";
import { isSlug, toSlug } from "../../src/module/utils/string.mjs";
import { cleanDocument, loadDefaults } from "./clean-fields.mjs";
import {
  DOCUMENT_COLLECTION_KEYS,
  EXPAND_ADVENTURES,
  FOLDERS,
  PSEUDO_COLLECTION_KEYS,
  SCENE_COLLECTION_KEYS,
  YAML,
  YAML_OPTIONS,
} from "./constants.mjs";

/**
 * @typedef {object} CompendiumNode
 * @property {string} name
 * @property {string|null} sup
 */

/** @type {Record<string, Record<string, CompendiumNode>>} */
const PACK_REGISTRY = {};

const state = { buildRegistry: true, pack: null };
const allPaths = new Set();
let prefix;

/**
 * Register a document to the pack registry.
 * @param {string} pack
 * @param {object} doc
 */
function registerDocument(pack, doc) {
  /** @type {CompendiumNode} */
  const node = { name: toSlug(doc.name), sup: null };
  if (doc.system?._sup) { node.sup = doc.system._sup; }
  if (!PACK_REGISTRY[pack]) { PACK_REGISTRY[pack] = {}; }
  PACK_REGISTRY[pack][doc._id] = node;
}

/**
 * Convert a string to a kepap-case path.
 * @param {string} str - The string to convert.
 * @returns {string} The kebab-case version of the string.
 */
export function toPathKebabCase(str) {
  return isSlug(str)
    ? str
    : str.replace(/[\s_]+/g, "-").replace(/([a-z\d])([A-Z])/g, "$1-$2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
      .toLowerCase();
}

/**
 * Derive the name for a document by searching through the pack registry.
 * @param {string} pack
 * @param {string} id
 * @returns {string}
 */
function deriveName(pack, id) {
  const node = PACK_REGISTRY[pack][id];
  if (node.sup) { return `${deriveName(pack, node.sup)}-${node.name}`; }
  return node.name;
}

// Execution Loop
// ==============

/**
 * Unpack a pack.
 * @param {string} pack
 * @param {boolean} buildRegistry
 */
async function unpackPack(pack, buildRegistry) {
  prefix = `./src/packs/${toPathKebabCase(pack)}`;
  const directory = `./src/packs/${toPathKebabCase(pack)}`;
  if (buildRegistry) { console.log(`Building registry for ${pack}`); }
  else { console.log(`Unpacking ${pack} to ${directory}`); }
  const extractOptions = {
    expandAdventures: EXPAND_ADVENTURES,
    folders: FOLDERS,
    omitVolatile: true,
    transformEntry,
    transformFolderName,
    transformName,
    yaml: YAML,
    yamlOptions: YAML_OPTIONS,
  };
  state.pack = pack;
  state.buildRegistry = buildRegistry;
  await extractPack(`./packs/${pack}`, prefix, extractOptions);
}

await loadDefaults();
const packs = await fs.readdir("./packs");
for (const pack of packs) { await unpackPack(pack, true); }
for (const pack of packs) { await unpackPack(pack, false); }
await removeOldFilesFromRoot("./src/packs");

// Old File Removal
// ================

/**
 * Remove every old file. This happens after unpacking so that `omitVolatile` has files to compare against.
 * @param {string} root
 * @returns {Promise<boolean>} Whether the directory is now empty.
 */
async function removeOldFilesFromRoot(root) {
  const keep = new Set([...allPaths].map((p) => path.normalize(p)));
  return await removeOldFilesFromDirectory(root, keep);
}

/**
 * Remove all the old files from a directory.
 * @param {string} dir
 * @param {Set<string>} keep
 * @returns {Promise<boolean>} Whether the directory is now empty.
 */
async function removeOldFilesFromDirectory(dir, keep) {
  const dirents = await fs.readdir(dir, { withFileTypes: true });
  let empty = true;
  for (const dirent of dirents) {
    const entryPath = path.join(dir, dirent.name);
    if (dirent.isDirectory()) {
      if (await removeOldFilesFromDirectory(entryPath, keep)) { await fs.rmdir(entryPath); }
      else { empty = false; }
    } else if (keep.has(path.normalize(entryPath))) {
      empty = false;
    } else {
      console.log(`Removing old file ${entryPath}`);
      await fs.unlink(entryPath);
    }
  }
  return empty;
}

// Document Transformation
// =======================

/**
 * @param {object} doc
 * @param {object} context
 * @returns {string}
 */
function transformName(doc, context) {
  let name = toSlug(doc.name);
  if (!state.buildRegistry) { name = deriveName(state.pack, doc._id); }
  name = `${name}.${YAML ? "yml" : "json"}`;
  if (context.folder) { name = path.join(context.folder, name); }
  allPaths.add(`${prefix}/${name}`);
  return name;
}

/**
 * @param {object} doc
 * @returns {string}
 */
function transformFolderName(doc) {
  return toSlug(doc.name);
}

/**
 * Clean a document.
 * @param {object} doc
 */
function cleanEntry(doc) {
  cleanDocument(doc);
  if (doc.system) {
    for (const key of PSEUDO_COLLECTION_KEYS) {
      if (doc.system[key]) {
        for (const m of Object.values(doc.system[key])) {
          delete m.sort;
          if (m.constructionNodes) {
            m.constructionNodes = Object.values(m.constructionNodes).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
            for (const n of m.constructionNodes) { delete n.sort; }
          }
          for (const b of m.behaviors ?? []) { delete b._stats; }
        }
        const sorted = sortWidgets(doc.system[key]);
        if (sorted) { doc.system[key] = sorted; }
      }
    }
  }
  if (doc._stats) {
    delete doc._stats.coreVersion;
    delete doc._stats.lastModifiedBy;
    delete doc._stats.systemId;
    delete doc._stats.systemVersion;
    if (!doc._stats.compendiumSource) { delete doc._stats.compendiumSource; }
    if (!doc._stats.duplicateSource) { delete doc._stats.duplicateSource; }
    if (!Object.keys(doc._stats).length) { delete doc._stats; }
  }
}

/**
 * @param {object} doc
 * @returns {boolean|void}
 */
function transformEntry(doc) {
  if (state.buildRegistry) {
    registerDocument(state.pack, doc);
    return false;
  }
  cleanEntry(doc);
  if (doc.system) { conformDataValues(doc.system); }
  DOCUMENT_COLLECTION_KEYS.forEach(key => doc[key]?.forEach(d => transformEntry(d)));
  if (doc._key.startsWith("!scenes!")) { SCENE_COLLECTION_KEYS.forEach(key =>
      doc[key]?.forEach(d => transformEntry(d))
    ); }
  ["effects", "items"].forEach(key => {
    doc[key]?.sort((a, b) => {
      const hasSupA = a.system?._sup != null;
      const hasSupB = b.system?._sup != null;
      if (hasSupA !== hasSupB) { return hasSupA - hasSupB; }
      return (a.name ?? "").localeCompare(b.name ?? "");
    });
  });
  if (doc.results) {
    doc.results.sort((a, b) => (a.range[0] - b.range[0]));
  }
  if (!doc._key.includes("scene")) { conformDataValues(doc); }
}

/**
 * Trim whitespace in HTML strings.
 * @param {string} value
 * @returns {string}
 */
function trimWhitespace(value) {
  if (!/<[a-z][^>]*>/i.test(value)) { return value; }
  return value.replace(/\s+/g, " ").replace(/>\s+</g, "><").trim();
}

/**
 * @param {object} obj
 * @returns {object}
 */
function conformDataValues(obj) {
  if (Array.isArray(obj)) {
    for (let i = obj.length - 1; i >= 0; i--) {
      if (obj[i] === "") { obj.splice(i, 1); }
      else if (typeof obj[i] === "object" && obj[i] !== null) { conformDataValues(obj[i]); }
    }
  } else {
    for (const key in obj) {
      if (obj[key] === "") { delete obj[key]; }
      if (obj[key] === "{}") { delete obj[key]; }
      else if (obj[key] === null) { delete obj[key]; }
      else if (Array.isArray(obj[key])) {
        // Pseudo-document collections are arrays by now, so their entries need conforming too.
        conformDataValues(obj[key]);
        if (obj[key].length === 0) { delete obj[key]; }
        else if (typeof obj[key][0] === "string" && obj[key].length > 1) {
          {
            obj[key].sort((a, b) => toPackName(a).localeCompare(toPackName(b)));
          }
        } else if (typeof obj[key][0] === "number" && obj[key].length > 1) {
          obj[key].sort((a, b) => a - b);
        }
      } else if (typeof obj[key] === "object" && obj[key] !== null) {
        // Conform children first so an object emptied by the recursion is removed in the same pass.
        conformDataValues(obj[key]);
        if (Object.keys(obj[key]).length === 0) { delete obj[key]; }
      } else if (typeof obj[key] === "string") {
        obj[key] = trimWhitespace(obj[key]);
      }
    }
  }
  return obj;
}

/**
 * @typedef MinimalWidgetData
 * @property {string} type
 * @property {string} _id
 * @property {string[]} [disabledToggles]
 */

/**
 * Sorts widgets consistently.
 * @param {Record<string, MinimalWidgetData>} widgets
 * @returns {MinimalWidgetData[]}
 */
function sortWidgets(widgets) {
  const COMPETENCY_MAP = {
    0: [0, 0, 0],
    1: [1, 0, 0],
    2: [1, 1, 0],
    3: [0, 1, 0],
    4: [1, 0, 1],
    5: [1, 1, 1],
    6: [0, 1, 1],
    7: [0, 0, 1],
  };
  const PAIR_MAP = { 0: [0, 0], 1: [1, 0], 2: [1, 1], 3: [0, 1] };
  const STRING_MAP = Object.fromEntries(Object.entries(COMPETENCY_MAP).map(([key, arr]) => [arr.join(""), key]));
  const PAIR_STRING_MAP = Object.fromEntries(Object.entries(PAIR_MAP).map(([key, arr]) => [arr.join(""), key]));

  const activeString = (m, ids) => ids.map(id => Number(!m.disabledToggles?.includes(id))).join("");

  const sortableArray = Object.values(widgets).map((m) => {
    const compSort = STRING_MAP[activeString(m, ["competenceNone", "competenceProficient", "competenceFluent"])];
    const hSort = PAIR_STRING_MAP[activeString(m, ["unheightened", "heightened"])];
    const cSort = PAIR_STRING_MAP[activeString(m, ["resultsBase", "resultsBaseCrit"])];
    const aSort = PAIR_STRING_MAP[activeString(m, ["resultsAlt", "resultsAltCrit"])];
    return { data: m, sortKey: m.type + compSort + hSort + cSort + aSort };
  });

  sortableArray.sort((a, b) => {
    if (a.sortKey < b.sortKey) { return -1; }
    if (a.sortKey > b.sortKey) { return 1; }
    return 0;
  });

  return sortableArray.map(({ data }) => data);
}

/**
 * Convert a UUID to a name.
 * @param {string} uuid
 * @returns {string}
 */
function toPackName(uuid) {
  let name = uuid;
  if (uuid.startsWith("Compendium.teriock.")) {
    const parts = uuid.split(".");
    if (parts.length === 5) {
      const packId = parts[2];
      const docId = parts[4];
      if (PACK_REGISTRY[packId] && PACK_REGISTRY[packId][docId]) { name = PACK_REGISTRY[packId][docId]?.name ?? name; }
    }
  }
  return name;
}
