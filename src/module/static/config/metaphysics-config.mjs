import { preLocalizeObject } from "../../helpers/localization.mjs";
import { wikiIndexToConfig } from "../../utils/_module.mjs";
import { thumbnails } from "../display/_module.mjs";

export default {
  domains: wikiIndexToConfig("domain", "TERIOCK.TERMS.Domains"),
  effectTypes: wikiIndexToConfig("effect", "TERIOCK.TERMS.EffectTypes"),
  elements: {
    celestial: { img: thumbnails.manifest.element.celestial, label: "TERIOCK.TERMS.Elements.celestial", special: true },
    flame: { img: thumbnails.manifest.element.flame, label: "TERIOCK.TERMS.Elements.flame" },
    life: { img: thumbnails.manifest.element.life, label: "TERIOCK.TERMS.Elements.life" },
    nature: { img: thumbnails.manifest.element.nature, label: "TERIOCK.TERMS.Elements.nature" },
    necromancy: { img: thumbnails.manifest.element.necromancy, label: "TERIOCK.TERMS.Elements.necromancy" },
    storm: { img: thumbnails.manifest.element.storm, label: "TERIOCK.TERMS.Elements.storm" },
  },
  illusionLevels: {
    0: { label: "TERIOCK.COMMON.None", short: "TERIOCK.COMMON.None" },
    1: { label: "TERIOCK.EFFECTS.IllusionLevel.minor", short: "TERIOCK.EFFECTS.Level.minor" },
    2: { label: "TERIOCK.EFFECTS.IllusionLevel.full", short: "TERIOCK.EFFECTS.Level.full" },
    3: { label: "TERIOCK.EFFECTS.IllusionLevel.greater", short: "TERIOCK.EFFECTS.Level.greater" },
  },
  insanityLevels: {
    0: { label: "TERIOCK.COMMON.None", short: "TERIOCK.COMMON.None" },
    1: { label: "TERIOCK.EFFECTS.InsanityLevel.minor", short: "TERIOCK.EFFECTS.Level.minor" },
    2: { label: "TERIOCK.EFFECTS.InsanityLevel.full", short: "TERIOCK.EFFECTS.Level.full" },
    3: { label: "TERIOCK.EFFECTS.InsanityLevel.greater", short: "TERIOCK.EFFECTS.Level.greater" },
  },
  levelEffectTypes: ["illusion", "insanity", "transformation", "vision"],
  powerSources: wikiIndexToConfig("source", "TERIOCK.TERMS.PowerSources"),
  transformationLevels: {
    0: { label: "TERIOCK.COMMON.None", short: "TERIOCK.COMMON.None" },
    1: { label: "TERIOCK.EFFECTS.TransformationLevel.minor", short: "TERIOCK.EFFECTS.Level.minor" },
    2: { label: "TERIOCK.EFFECTS.TransformationLevel.full", short: "TERIOCK.EFFECTS.Level.full" },
    3: { label: "TERIOCK.EFFECTS.TransformationLevel.greater", short: "TERIOCK.EFFECTS.Level.greater" },
  },
  visionLevels: {
    0: { label: "TERIOCK.COMMON.None", short: "TERIOCK.COMMON.None" },
    1: { label: "TERIOCK.EFFECTS.VisionLevel.minor", short: "TERIOCK.EFFECTS.Level.minor" },
    2: { label: "TERIOCK.EFFECTS.VisionLevel.full", short: "TERIOCK.EFFECTS.Level.full" },
    3: { label: "TERIOCK.EFFECTS.VisionLevel.greater", short: "TERIOCK.EFFECTS.Level.greater" },
  },
};

preLocalizeObject("CONFIG.metaphysics.domains", { key: "label" });
preLocalizeObject("CONFIG.metaphysics.effectTypes", { key: "label" });
preLocalizeObject("CONFIG.metaphysics.elements", { key: "label" });
preLocalizeObject("CONFIG.metaphysics.illusionLevels", { keys: ["label", "short"] });
preLocalizeObject("CONFIG.metaphysics.insanityLevels", { keys: ["label", "short"] });
preLocalizeObject("CONFIG.metaphysics.powerSources", { key: "label" });
preLocalizeObject("CONFIG.metaphysics.transformationLevels", { keys: ["label", "short"] });
preLocalizeObject("CONFIG.metaphysics.visionLevels", { keys: ["label", "short"] });
