import fs from "fs";
import path from "path";

import { default as index } from "../../src/json/wiki-index.json" with { type: "json" };
import { toCamelCase } from "../../src/module/utils/string.mjs";
import { sortObject } from "../script-utils.mjs";

/**
 * Recursively merge any number of localization objects.
 * @param {object} target
 * @param {...object} sources
 * @returns {object}
 */
function mergeObjects(target, ...sources) {
  for (const source of sources) {
    if (!source) { continue; }
    for (const key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        if (source[key] !== null && typeof source[key] === "object") {
          if (!target[key]) { target[key] = {}; }
          mergeObjects(target[key], source[key]);
        } else {
          target[key] = source[key];
        }
      }
    }
  }
  return target;
}

const SRC = path.join(".", "src", "en");
const DIR = path.join(".", "lang");
const DST = path.join(DIR, "en.json");
const LANG = {};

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

for (const file of fs.readdirSync(SRC).filter(f => f.endsWith(".json")).sort()) {
  mergeObjects(LANG, JSON.parse(fs.readFileSync(path.join(SRC, file), "utf-8")));
}

LANG.TERIOCK.STATUSES.Conditions = wikiKeys(index.condition);

Object.assign(LANG.TERIOCK.TERMS, {
  Classes: wikiKeys(index.class),
  Classifications: wikiKeys(index.classification, true),
  Domains: wikiKeys(index.domain),
  EffectTypes: wikiKeys(index.effect, true),
  Elements: wikiKeys(index.element),
  Families: wikiKeys(index.family, true),
  PowerSources: wikiKeys(index.source),
  Terrains: wikiKeys(index.terrain),
  Tradecrafts: wikiKeys(index.tradecraft),
  Traits: { ...wikiKeys(index.trait, true), corporeal: "Corporeal", skeletal: "Skeletal", spectral: "Spectral" },
});

// Write and then rename after so Foundry's hot reload never deals with a partially written file.
await fs.promises.writeFile(`${DST}.tmp`, JSON.stringify(sortObject(LANG), null, 2), "utf-8");
await fs.promises.rename(`${DST}.tmp`, DST);
