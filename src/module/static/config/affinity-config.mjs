import { preLocalizeObject } from "../../helpers/localization.mjs";
import { thumbnails } from "../display/_module.mjs";

// TODO: Migrate everything to registry.
export default {
  // no sort
  conditions: [
    { category: "effect", status: "hollied", type: "resistance", value: "reanimation" },
    { category: "effect", status: "terrored", type: "resistance", value: "healing" },
    { category: "effect", status: "terrored", type: "resistance", value: "revival" },
    { category: "condition", status: "frenzied", type: "resistance", value: "frightened" },
    { category: "condition", status: "defying-death", type: "resistance", value: "dead" },
    { category: "condition", status: "defying-death", type: "resistance", value: "unconscious" },
    { category: "condition", status: "allured", type: "binding", value: "allured" },
    { category: "other", status: "burned", type: "incapability", value: "TERIOCK.AFFINITY.CONDITIONS.burned" },
    { category: "other", status: "silenced", type: "incapability", value: "TERIOCK.AFFINITY.CONDITIONS.silenced" },
    { category: "other", status: "frenzied", type: "ineptitude", value: "TERIOCK.AFFINITY.CONDITIONS.frenzied" },
  ],
  // no sort
  groups: {
    immunities: { label: "TERIOCK.AFFINITY.GROUPS.immunities", types: ["hexseal", "immunity", "susceptibility"] },
    resistances: { label: "TERIOCK.AFFINITY.GROUPS.resistances", types: ["hexproof", "resistance", "vulnerability"] },
    boosts: { label: "TERIOCK.AFFINITY.GROUPS.boosts", types: ["takeDeboost", "takeBoost"] },
    bindings: { label: "TERIOCK.AFFINITY.GROUPS.bindings", types: ["binding"] },
    capabilities: {
      label: "TERIOCK.AFFINITY.GROUPS.capabilities",
      types: ["adeptitude", "ineptitude", "incapability"],
    },
  },
  resistanceThreshold: 10,
  // no sort
  types: {
    hexseal: {
      button: "TERIOCK.DICE.UseHexseal",
      hex: true,
      hook: "hexseal",
      identifier: "keyword:hexseal",
      img: thumbnails.manifest.effect.hexseal,
      kind: "wondrous",
      label: "TYPES.Affinity.hexseal",
      protection: true,
    },
    immunity: {
      button: "TERIOCK.DICE.UseImmunity",
      hook: "immune",
      identifier: "keyword:immunity",
      img: thumbnails.manifest.effect.immunity,
      kind: "positive",
      label: "TYPES.Affinity.immunity",
      protection: true,
    },
    susceptibility: {
      identifier: "keyword:susceptibility",
      img: thumbnails.manifest.keyword.susceptibility,
      kind: "negative",
      label: "TYPES.Affinity.susceptibility",
      weakness: true,
    },
    hexproof: {
      button: "TERIOCK.DICE.RollHexproof",
      competence: true,
      hex: true,
      hook: "hexproof",
      identifier: "keyword:hexproof",
      img: thumbnails.manifest.effect.hexproof,
      kind: "wondrous",
      label: "TYPES.Affinity.hexproof",
      protection: true,
      threshold: true,
    },
    resistance: {
      button: "TERIOCK.DICE.RollResistance",
      competence: true,
      hook: "resist",
      identifier: "keyword:resistance",
      img: thumbnails.manifest.effect.resistance,
      kind: "positive",
      label: "TYPES.Affinity.resistance",
      protection: true,
      threshold: true,
    },
    vulnerability: {
      identifier: "keyword:vulnerability",
      img: thumbnails.manifest.keyword.vulnerability,
      kind: "negative",
      label: "TYPES.Affinity.vulnerability",
      weakness: true,
    },
    takeBoost: {
      identifier: "keyword:boosted",
      img: thumbnails.manifest.keyword.boosted,
      kind: "negative",
      label: "TYPES.Affinity.takeBoost",
      stacking: true,
    },
    takeDeboost: {
      identifier: "keyword:deboosted",
      img: thumbnails.manifest.keyword.deboosted,
      kind: "positive",
      label: "TYPES.Affinity.takeDeboost",
      stacking: true,
    },
    binding: {
      identifier: "keyword:bound",
      img: thumbnails.manifest.condition.bound,
      kind: "negative",
      label: "TYPES.Affinity.binding",
      weakness: true,
    },
    adeptitude: {
      childChange: "system.costs.tweaks.adept",
      children: true,
      identifier: "keyword:adept",
      img: thumbnails.manifest.keyword.adept,
      kind: "positive",
      label: "TYPES.Affinity.adeptitude",
      stacking: true,
    },
    ineptitude: {
      childChange: "system.costs.tweaks.inept",
      children: true,
      identifier: "keyword:inept",
      img: thumbnails.manifest.keyword.inept,
      kind: "negative",
      label: "TYPES.Affinity.ineptitude",
      stacking: true,
    },
    incapability: {
      children: true,
      identifier: "keyword:incapable",
      img: thumbnails.manifest.keyword.incapable,
      kind: "negative",
      label: "TYPES.Affinity.incapability",
    },
  },
};

preLocalizeObject("CONFIG.affinity.types", { key: "label", keys: ["label", "button"], sort: true });
