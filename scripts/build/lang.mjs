import fs from "fs";
import path from "path";

import { default as index } from "../../src/json/wiki-index.json" with { type: "json" };
import { toCamelCase } from "../../src/module/utils/string.mjs";
import { mergeObjects, sortObject } from "../script-utils.mjs";

const SRC = path.join(".", "src", "en");
const DIR = path.join(".", "lang");
const DST = path.join(DIR, "en.json");

if (!fs.existsSync(DIR)) { fs.mkdirSync(DIR); }

const WIKI_TITLE_SUFFIXES = [" classification armaments", " family creatures", " trait creatures", " effects"];

/**
 * Capitalize each word.
 * @param {string} str
 * @returns {string}
 */
function toTitleCase(str) {
  return str.replace(/(?:^|\s|-)\w/g, (match) => match.toUpperCase());
}

/**
 * Get a display name from a wiki page title.
 * @param {string} title
 * @param {boolean} titleCase
 * @returns {string}
 */
function cleanWikiPage(title, titleCase) {
  let name = title.split(":").slice(1).join(":");
  const suffix = WIKI_TITLE_SUFFIXES.find(s => name.endsWith(s));
  if (suffix) { name = name.slice(0, -suffix.length); }
  return titleCase ? toTitleCase(name) : name;
}

/**
 * Wiki index keys are identifiers so they are kebab-case. Localization keys are camelCase.
 * @param {Record<string, string>} obj
 * @param {boolean} [titleCase=false]
 * @returns {Record<string, string>}
 */
function wikiKeys(obj, titleCase = false) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [toCamelCase(k), cleanWikiPage(v, titleCase)]));
}

const WIKI_LANG = {
  ARMAMENT: { CLASSIFICATIONS: wikiKeys(index.classification, true) },
  CLASS: { TYPES: wikiKeys(index.class) },
  EFFECT: { STATUSES: wikiKeys(index.condition) },
  METAPHYSICS: {
    DOMAINS: wikiKeys(index.domain),
    EFFECT_TYPES: wikiKeys(index.effect, true),
    ELEMENTS: wikiKeys(index.element),
    POWER_SOURCES: wikiKeys(index.source),
  },
  TAXONOMY: { FAMILIES: wikiKeys(index.family, true), TRAITS: wikiKeys(index.trait, true) },
  TERRAIN: { TYPES: wikiKeys(index.terrain) },
  TRADECRAFT: { TYPES: wikiKeys(index.tradecraft) },
};

const LANG = mergeObjects(
  { TERIOCK: WIKI_LANG },
  ...fs.readdirSync(SRC).filter(f => f.endsWith(".json")).sort().map(f =>
    JSON.parse(fs.readFileSync(path.join(SRC, f), "utf-8"))
  ),
);

// Write and then rename after so Foundry's hot reload never deals with a partially written file.
await fs.promises.writeFile(`${DST}.tmp`, JSON.stringify(sortObject(LANG), null, 2), "utf-8");
await fs.promises.rename(`${DST}.tmp`, DST);
