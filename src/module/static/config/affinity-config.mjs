import { preLocalizeObject } from "../../helpers/localization.mjs";
import { colors, thumbnails } from "../display/_module.mjs";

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
    { category: "other", status: "burned", type: "incapability", value: "TERIOCK.AFFINITIES.Condition.burned" },
    { category: "other", status: "silenced", type: "incapability", value: "TERIOCK.AFFINITIES.Condition.silenced" },
    { category: "other", status: "frenzied", type: "ineptitude", value: "TERIOCK.AFFINITIES.Condition.frenzied" },
  ],
  // no sort
  groups: {
    immunities: {
      label: "TERIOCK.SHEETS.Actor.Affinities.GROUPS.immunities",
      types: ["hexseal", "immunity", "susceptibility"],
    },
    resistances: {
      label: "TERIOCK.SHEETS.Actor.Affinities.GROUPS.resistances",
      types: ["hexproof", "resistance", "vulnerability"],
    },
    boosts: { label: "TERIOCK.SHEETS.Actor.Affinities.GROUPS.boosts", types: ["takeDeboost", "takeBoost"] },
    bindings: { label: "TERIOCK.SHEETS.Actor.Affinities.GROUPS.bindings", types: ["binding"] },
    capabilities: {
      label: "TERIOCK.SHEETS.Actor.Affinities.GROUPS.capabilities",
      types: ["adeptitude", "ineptitude", "incapability"],
    },
  },
  resistanceThreshold: 10,
  // no sort
  types: {
    hexseal: {
      button: "TERIOCK.ROLLS.Hexseal.button",
      color: colors.palette.purple,
      hex: true,
      hook: "hexseal",
      identifier: "keyword:hexseal",
      img: thumbnails.manifest.effect.hexseal,
      label: "TERIOCK.TERMS.Affinities.hexseal.single",
      protection: true,
    },
    immunity: {
      button: "TERIOCK.ROLLS.Immune.button",
      color: colors.palette.green,
      hook: "immune",
      identifier: "keyword:immunity",
      img: thumbnails.manifest.effect.immunity,
      label: "TERIOCK.TERMS.Affinities.immunity.single",
      protection: true,
    },
    susceptibility: {
      color: colors.palette.red,
      identifier: "keyword:susceptibility",
      img: thumbnails.manifest.keyword.susceptibility,
      label: "TERIOCK.TERMS.Affinities.susceptibility.single",
      weakness: true,
    },
    hexproof: {
      button: "TERIOCK.ROLLS.Hexproof.button",
      color: colors.palette.purple,
      competence: true,
      hex: true,
      hook: "hexproof",
      identifier: "keyword:hexproof",
      img: thumbnails.manifest.effect.hexproof,
      label: "TERIOCK.TERMS.Affinities.hexproof.single",
      protection: true,
      threshold: true,
    },
    resistance: {
      button: "TERIOCK.ROLLS.Resist.button",
      color: colors.palette.green,
      competence: true,
      hook: "resist",
      identifier: "keyword:resistance",
      img: thumbnails.manifest.effect.resistance,
      label: "TERIOCK.TERMS.Affinities.resistance.single",
      protection: true,
      threshold: true,
    },
    vulnerability: {
      color: colors.palette.red,
      identifier: "keyword:vulnerability",
      img: thumbnails.manifest.keyword.vulnerability,
      label: "TERIOCK.TERMS.Affinities.vulnerability.single",
      weakness: true,
    },
    takeBoost: {
      color: colors.palette.red,
      identifier: "keyword:boosted",
      img: thumbnails.manifest.keyword.boosted,
      label: "TERIOCK.TERMS.Affinities.takeBoost.single",
      stacking: true,
    },
    takeDeboost: {
      color: colors.palette.green,
      identifier: "keyword:deboosted",
      img: thumbnails.manifest.keyword.deboosted,
      label: "TERIOCK.TERMS.Affinities.takeDeboost.single",
      stacking: true,
    },
    binding: {
      color: colors.palette.red,
      identifier: "keyword:bound",
      img: thumbnails.manifest.condition.bound,
      label: "TERIOCK.TERMS.Affinities.binding.single",
      weakness: true,
    },
    adeptitude: {
      childChange: "system.costs.tweaks.adept",
      children: true,
      color: colors.palette.green,
      identifier: "keyword:adept",
      img: thumbnails.manifest.keyword.adept,
      label: "TERIOCK.TERMS.Affinities.adeptitude.single",
      stacking: true,
    },
    ineptitude: {
      childChange: "system.costs.tweaks.inept",
      children: true,
      color: colors.palette.red,
      identifier: "keyword:inept",
      img: thumbnails.manifest.keyword.inept,
      label: "TERIOCK.TERMS.Affinities.ineptitude.single",
      stacking: true,
    },
    incapability: {
      children: true,
      color: colors.palette.red,
      identifier: "keyword:incapable",
      img: thumbnails.manifest.keyword.incapable,
      label: "TERIOCK.TERMS.Affinities.incapability.single",
    },
  },
};

preLocalizeObject("CONFIG.affinity.types", { key: "label", keys: ["label", "button"], sort: true });
