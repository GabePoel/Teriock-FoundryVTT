import { default as dprintConfig } from "../../dprint.json" with { type: "json" };
import { default as system } from "../../system.json" with { type: "json" };

export const BUILDER_NAME = "teriockBuilder00";
export const CORE_VERSION = system.compatibility.minimum.toString();
export const DOCUMENT_COLLECTION_KEYS = ["behaviors", "cards", "categories", "effects", "items", "pages", "results"];
export const EXPAND_ADVENTURES = true;
export const FOLDERS = true;
export const PSEUDO_COLLECTION_KEYS = ["activations", "advancements", "affinities", "automations", "expirations"];
export const SCENE_COLLECTION_KEYS = [
  "drawings",
  "levels",
  "lights",
  "notes",
  "regions",
  "sounds",
  "tiles",
  "tokens",
  "walls",
];
export const SYSTEM_ID = system.id;
export const SYSTEM_VERSION = system.version;
export const YAML = true;

export const BASIC_STATS = {
  coreVersion: CORE_VERSION,
  lastModifiedBy: BUILDER_NAME,
  systemId: SYSTEM_ID,
  systemVersion: SYSTEM_VERSION,
};

export const YAML_OPTIONS = { lineWidth: dprintConfig.lineWidth, quoteStyle: "double", sortKeys: true };
