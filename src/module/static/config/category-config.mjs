import { preLocalizeObject } from "../../helpers/localization.mjs";

/** @enum {Teriock.Config.CategoryEntry} */
const categoryConfig = {
  ability: {
    label: "TYPES.ActiveEffect.ability",
    suggestions: "registry",
    qualifierBuilder: (slug, exec = "exec.") => `@${exec}identifier.ability.${slug}`,
  },
  body: {
    label: "TYPES.Item.body",
    suggestions: "registry",
    qualifierBuilder: (slug, exec = "exec.") =>
      `or(@${exec}identifier.body.${slug}, @armament.identifier.body.${slug}, @ammunition.identifier.body.${slug})`,
  },
  class: {
    label: "TYPES.JournalEntryPage.class",
    suggestions: "CONFIG.class.classes",
    qualifierBuilder: (slug, exec = "exec.") =>
      exec ? `or(@ranks.class.${slug}, @${exec}rank.class.${slug})` : `@rank.class.${slug}`,
  },
  classification: {
    homebrew: true,
    label: "TERIOCK.SYSTEMS.Armament.FIELDS.classifications.label",
    suggestions: "CONFIG.equipment.classifications",
    qualifierBuilder: (slug, exec = "exec.") =>
      `or(@${exec}classification.${slug}, @armament.classification.${slug}, @ammunition.classification.${slug})`,
  },
  condition: {
    label: "TYPES.ActiveEffect.condition",
    suggestions: "registry",
    qualifierBuilder: slug => `@apply.condition.${slug}`,
  },
  damage: {
    label: "TERIOCK.TERMS.HarmSubtypes.damage",
    suggestions: "registry",
    qualifierBuilder: slug => `@damage.${slug}`,
  },
  domain: {
    homebrew: true,
    label: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.domains.label",
    suggestions: "CONFIG.metaphysics.domains",
    qualifierBuilder: (slug, exec = "exec.") => `@${exec}domain.${slug}`,
  },
  drain: {
    label: "TERIOCK.TERMS.HarmSubtypes.drain",
    suggestions: "registry",
    qualifierBuilder: slug => `@drain.${slug}`,
  },
  effect: {
    homebrew: true,
    label: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.effectTypes.label",
    suggestions: "CONFIG.metaphysics.effectTypes",
    qualifierBuilder: (slug, exec = "exec.") => `@${exec}effect.${slug}`,
  },
  element: {
    homebrew: true,
    label: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.elements.label",
    suggestions: "CONFIG.metaphysics.elements",
    qualifierBuilder: (slug, exec = "exec.") => `@${exec}element.${slug}`,
  },
  equipment: {
    label: "TYPES.Item.equipment",
    suggestions: "registry",
    qualifierBuilder: (slug, exec = "exec.") =>
      `or(@${exec}identifier.equipment.${slug}, @armament.identifier.equipment.${slug}, @ammunition.identifier.equipment.${slug})`,
  },
  faction: {
    label: "TERIOCK.TERMS.RuleSubtypes.faction",
    suggestions: "registry",
    qualifierBuilder: slug => `@faction.${slug}`,
  },
  family: {
    homebrew: true,
    label: "TERIOCK.SYSTEMS.Taxonomy.FIELDS.families.label",
    suggestions: "CONFIG.species.families",
    qualifierBuilder: slug => `@family.${slug}`,
  },
  illusion: {
    label: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.illusionLevel.label",
    suggestions: "CONFIG.metaphysics.illusionLevels",
    qualifierBuilder: (slug, exec = "exec.") => `eq(@${exec}illusion, ${slug})`,
  },
  insanity: {
    label: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.insanityLevel.label",
    suggestions: "CONFIG.metaphysics.insanityLevels",
    qualifierBuilder: (slug, exec = "exec.") => `eq(@${exec}insanity, ${slug})`,
  },
  property: {
    label: "TYPES.ActiveEffect.property",
    suggestions: "registry",
    qualifierBuilder: (slug, exec = "exec.") =>
      `or(@${exec}identifier.property.${slug}, @armament.property.${slug}, @ammunition.property.${slug}, @apply.property.${slug})`,
  },
  source: {
    homebrew: true,
    label: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.powerSources.label",
    suggestions: "CONFIG.metaphysics.powerSources",
    qualifierBuilder: (slug, exec = "exec.") => `@${exec}source.${slug}`,
  },
  species: {
    imgCategory: "creature",
    label: "TYPES.Item.species",
    suggestions: "registry",
    qualifierBuilder: slug => `@species.${slug}`,
  },
  style: {
    label: "TERIOCK.TERMS.RuleSubtypes.style",
    suggestions: "registry",
    qualifierBuilder: (slug, exec = "exec.") =>
      `or(@${exec}style.${slug}, @armament.style.${slug}, @ammunition.style.${slug})`,
  },
  terrain: {
    homebrew: true,
    label: "TERIOCK.SCHEMA.Terrains.label",
    suggestions: "CONFIG.terrain.terrains",
    qualifierBuilder: slug => `@terrain.${slug}`,
  },
  tradecraft: {
    label: "TERIOCK.SHEETS.Actor.TABS.tradecrafts",
    suggestions: "CONFIG.tradecraft.tradecrafts",
    qualifierBuilder: (slug, exec = "exec.") => `@${exec}tradecraft.${slug}`,
  },
  trait: {
    homebrew: true,
    label: "TERIOCK.SYSTEMS.Taxonomy.FIELDS.traits.label",
    suggestions: "CONFIG.species.traits",
    qualifierBuilder: slug => `@trait.${slug}`,
  },
  transformation: {
    label: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.transformationLevel.label",
    suggestions: "CONFIG.metaphysics.transformationLevels",
    qualifierBuilder: (slug, exec = "exec.") => `eq(@${exec}transformation, ${slug})`,
  },
  undead: {
    label: "TERIOCK.SYSTEMS.Taxonomy.FIELDS.undeadLevel.label",
    suggestions: "CONFIG.species.undeadLevels",
    qualifierBuilder: slug => `eq(@undead, ${slug})`,
  },
  vision: {
    label: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.visionLevel.label",
    suggestions: "CONFIG.metaphysics.visionLevels",
    qualifierBuilder: (slug, exec = "exec.") => `eq(@${exec}vision, ${slug})`,
  },

  other: { format: "none", label: "TERIOCK.COMMON.Other", suggestions: "none" },
};

export default categoryConfig;

preLocalizeObject("CONFIG.category", { keys: ["label"], last: "other", sort: true });
