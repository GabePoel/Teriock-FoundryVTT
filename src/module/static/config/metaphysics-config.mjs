import { preLocalizeObject } from "../../helpers/localization.mjs";
import { wikiIndexToConfig } from "../../utils/_module.mjs";
import { METAPHYSICS_LEVELS } from "../constants.mjs";
import { thumbnails } from "../display/_module.mjs";

/**
 * Levels of an effect type.
 * @param {string} type
 * @returns {Record<number, { label: string, short: string }>}
 */
function levels(type) {
  const entries = ["minor", "full", "greater"].map(
    level => [METAPHYSICS_LEVELS[level.toUpperCase()], {
      label: "TERIOCK.METAPHYSICS.TypedLevel",
      labelData: { level: `TERIOCK.METAPHYSICS.LEVELS.${level}`, type: `TERIOCK.METAPHYSICS.EFFECT_TYPES.${type}` },
      short: `TERIOCK.METAPHYSICS.LEVELS.${level}`,
    }]
  );
  return { [METAPHYSICS_LEVELS.NONE]: { label: "COMMON.None", short: "COMMON.None" }, ...Object.fromEntries(entries) };
}

export default {
  domains: wikiIndexToConfig("domain", "TERIOCK.METAPHYSICS.DOMAINS"),
  effectTypes: wikiIndexToConfig("effect", "TERIOCK.METAPHYSICS.EFFECT_TYPES"),
  elements: {
    celestial: {
      img: thumbnails.manifest.element.celestial,
      label: "TERIOCK.METAPHYSICS.ELEMENTS.celestial",
      special: true,
    },
    flame: { img: thumbnails.manifest.element.flame, label: "TERIOCK.METAPHYSICS.ELEMENTS.flame" },
    life: { img: thumbnails.manifest.element.life, label: "TERIOCK.METAPHYSICS.ELEMENTS.life" },
    nature: { img: thumbnails.manifest.element.nature, label: "TERIOCK.METAPHYSICS.ELEMENTS.nature" },
    necromancy: { img: thumbnails.manifest.element.necromancy, label: "TERIOCK.METAPHYSICS.ELEMENTS.necromancy" },
    storm: { img: thumbnails.manifest.element.storm, label: "TERIOCK.METAPHYSICS.ELEMENTS.storm" },
  },
  illusionLevels: levels("illusion"),
  insanityLevels: levels("insanity"),
  levelEffectTypes: ["illusion", "insanity", "transformation", "vision"],
  powerSources: wikiIndexToConfig("source", "TERIOCK.METAPHYSICS.POWER_SOURCES"),
  transformationLevels: levels("transformation"),
  visionLevels: levels("vision"),
};

preLocalizeObject("CONFIG.metaphysics.domains", { key: "label" });
preLocalizeObject("CONFIG.metaphysics.effectTypes", { key: "label" });
preLocalizeObject("CONFIG.metaphysics.elements", { key: "label" });
preLocalizeObject("CONFIG.metaphysics.illusionLevels", { keys: ["label", "short"] });
preLocalizeObject("CONFIG.metaphysics.insanityLevels", { keys: ["label", "short"] });
preLocalizeObject("CONFIG.metaphysics.powerSources", { key: "label" });
preLocalizeObject("CONFIG.metaphysics.transformationLevels", { keys: ["label", "short"] });
preLocalizeObject("CONFIG.metaphysics.visionLevels", { keys: ["label", "short"] });
