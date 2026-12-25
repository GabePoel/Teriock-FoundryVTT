import { preLocalizeObject } from "../../helpers/localization.mjs";
import { METAPHYSICS_LEVELS } from "../constants.mjs";

const TRANSFORMATION_PRESETS = {
  attributes: ["mov", "per", "snk", "str", "unp"],
  override: ["art", "size"],
  resets: ["gp", "hp"],
  suppress: ["backstory", "blessing", "body", "equipment", "familiar", "fluency", "pact", "rank", "sorcery", "species"],
};

/** @category Morph */
const config = {
  changes: {
    attribute: {
      get phase() {
        return TERIOCK.CONFIG.ability.attributeChange.phase;
      },
      get priority() {
        return TERIOCK.CONFIG.ability.attributeChange.priority + 1;
      },
    },
    size: { phase: "setup", priority: 5 },
    token: { phase: "initial", priority: 5 },
  },
  override: { art: { label: "TERIOCK.MORPH.OVERRIDES.art" }, size: { label: "TERIOCK.MORPH.OVERRIDES.size" } },
  // no sort
  presets: {
    none: {
      attributes: [],
      label: "COMMON.None",
      override: [],
      resets: [],
      suppress: [],
      transformationLevel: METAPHYSICS_LEVELS.NONE,
    },
    minor: {
      ...TRANSFORMATION_PRESETS,
      label: "TERIOCK.METAPHYSICS.LEVELS.minor",
      transformationLevel: METAPHYSICS_LEVELS.MINOR,
    },
    full: {
      ...TRANSFORMATION_PRESETS,
      label: "TERIOCK.METAPHYSICS.LEVELS.full",
      transformationLevel: METAPHYSICS_LEVELS.FULL,
    },
    greater: {
      ...TRANSFORMATION_PRESETS,
      attributes: ["int", ...TRANSFORMATION_PRESETS.attributes],
      label: "TERIOCK.METAPHYSICS.LEVELS.greater",
      resets: ["mp", ...TRANSFORMATION_PRESETS.resets],
      transformationLevel: METAPHYSICS_LEVELS.GREATER,
    },
    all: {
      label: "TERIOCK.COMMON.All",
      transformationLevel: METAPHYSICS_LEVELS.NONE,
      get attributes() {
        return Object.keys(TERIOCK.CONFIG.attribute);
      },
      get override() {
        return Object.keys(config.override);
      },
      get resets() {
        return Object.keys(TERIOCK.CONFIG.stat);
      },
      get suppress() {
        return Object.keys(config.suppress);
      },
    },
  },
  suppress: {
    attunement: { label: "TYPES.ActiveEffect.attunement" },
    backstory: { label: "TYPES.Item.backstory" },
    blessing: { label: "TYPES.Item.blessing" },
    body: { label: "TYPES.Item.body" },
    consequence: { label: "TYPES.ActiveEffect.consequence" },
    curse: { label: "TYPES.Item.curse" },
    equipment: { label: "TYPES.Item.equipment", path: "system.stashed" },
    familiar: { label: "TYPES.Item.familiar" },
    fluency: { label: "TYPES.ActiveEffect.fluency" },
    holiday: { label: "TYPES.ActiveEffect.holiday" },
    insanity: { label: "TYPES.ActiveEffect.insanity" },
    mount: { label: "TYPES.Item.mount", path: "system.disabled" },
    pact: { label: "TYPES.Item.pact" },
    rank: { label: "TYPES.Item.rank" },
    resource: { label: "TYPES.ActiveEffect.resource" },
    scar: { label: "TYPES.Item.scar" },
    sorcery: { label: "TYPES.Item.sorcery" },
    species: { label: "TYPES.Item.species" },
  },
};

export default config;

preLocalizeObject("CONFIG.morph.override", { key: "label" });
preLocalizeObject("CONFIG.morph.presets", { key: "label" });
preLocalizeObject("CONFIG.morph.suppress", { key: "label" });
