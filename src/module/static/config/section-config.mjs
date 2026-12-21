import { preLocalizeObject } from "../../helpers/localization.mjs";
import costConfig from "./cost-config.mjs";
import statConfig from "./stat-config.mjs";

const executed = { consequence: true, imbuement: true };

/**
 * Ability results shown for each interaction.
 * @param {Teriock.Keys.Interaction} interaction
 * @returns {string[]}
 */
function interactionResults(interaction) {
  return { attack: ["hit", "critHit", "miss", "critMiss"], feat: ["fail", "critFail", "save", "critSave"] }[interaction]
    ?? ["fail", "save"];
}

/**
 * A result section.
 * @param {string} key
 * @returns {Teriock.Config.SectionEntry}
 */
function resultSection(key) {
  return {
    group: "results",
    label: `TERIOCK.EDITOR.SECTIONS.${key}`,
    path: `system.results.${key}`,
    types: { ability: s => interactionResults(s.interaction).includes(key), ...executed },
  };
}

/**
 * Sections of a description. They display after the loose description text, in this order.
 * @type {Record<string, Teriock.Config.SectionEntry>}
 */
// no sort
const sectionConfig = {
  elderSorcery: {
    group: "general",
    label: "TERIOCK.EDITOR.SECTIONS.elderSorcery",
    path: "system.elderSorceryIncant",
    types: { ability: s => s.provisions.has("elderSorcery"), ...executed },
    title: s =>
      s?.elements?.size
        ? _loc("TERIOCK.EDITOR.SECTIONS.elderSorceryElements", { elements: s.getStringForProperty("elements") })
        : "",
  },
  ...Object.fromEntries(
    Object.entries(statConfig).map((
      [k, v],
    ) => [`cost${k.capitalize()}`, {
      group: "costs",
      label: "TERIOCK.COST.Named",
      labelData: { key: v.label },
      path: `system.costs.primary.${k}.description`,
      types: { ability: true, ...executed },
    }]),
  ),
  ...Object.fromEntries(
    Object.entries(costConfig.components.keys).map((
      [k, v],
    ) => [`component${k.capitalize()}`, {
      group: "components",
      label: "TERIOCK.COST.NamedComponents",
      labelData: { key: v },
      path: `system.costs.components.${k}.description`,
      types: { ability: s => s.costs.components.has(k), ...executed },
    }]),
  ),
  trigger: {
    group: "execution",
    label: "TERIOCK.EDITOR.SECTIONS.trigger",
    path: "system.trigger",
    types: { ability: true, ...executed },
  },
  requirements: {
    group: "execution",
    label: "TERIOCK.EDITOR.SECTIONS.requirements",
    path: "system.requirements",
    types: { ability: true, ...executed },
  },
  improvement: {
    group: "adjustments",
    label: "TERIOCK.EDITOR.SECTIONS.improvement",
    path: "system.improvement",
    types: { ...executed },
  },
  limitation: {
    group: "adjustments",
    label: "TERIOCK.EDITOR.SECTIONS.limitation",
    path: "system.limitation",
    types: { ...executed },
  },
  ...Object.fromEntries(
    Object.entries(statConfig).filter(([, v]) => v.pool?.enabled).map((
      [k, v],
    ) => [`${k}Increase`, {
      group: "scaling",
      label: "TERIOCK.EDITOR.SECTIONS.poolIncrease",
      labelData: { key: v.label },
      path: `system.${k}Increase`,
      types: { species: true },
    }]),
  ),
  attributeIncrease: {
    group: "scaling",
    label: "TERIOCK.EDITOR.SECTIONS.attributeIncrease",
    path: "system.attributeIncrease",
    types: { species: true },
  },
  innateRanks: {
    group: "general",
    label: "TERIOCK.EDITOR.SECTIONS.innateRanks",
    path: "system.innateRanks",
    types: { species: true },
  },
  appearance: {
    group: "general",
    label: "TERIOCK.EDITOR.SECTIONS.appearance",
    path: "system.appearance",
    types: { body: true, equipment: true, mount: true, species: true },
  },
  hit: resultSection("hit"),
  critHit: resultSection("critHit"),
  miss: resultSection("miss"),
  critMiss: resultSection("critMiss"),
  fail: resultSection("fail"),
  critFail: resultSection("critFail"),
  save: resultSection("save"),
  critSave: resultSection("critSave"),
  proficient: {
    group: "competence",
    label: "TERIOCK.EDITOR.SECTIONS.proficient",
    path: "system.overview.proficient",
    types: { ability: true, ...executed },
  },
  fluent: {
    group: "competence",
    label: "TERIOCK.EDITOR.SECTIONS.fluent",
    path: "system.overview.fluent",
    types: { ability: true, ...executed },
  },
  heightened: {
    group: "execution",
    label: "TERIOCK.EDITOR.SECTIONS.heightened",
    path: "system.heightened",
    types: { ability: true, ...executed },
  },
  endCondition: {
    group: "execution",
    label: "TERIOCK.EDITOR.SECTIONS.endCondition",
    path: "system.endCondition",
    types: { ability: true, ...executed },
  },
  flaws: { group: "general", label: "TERIOCK.EDITOR.SECTIONS.flaws", path: "system.flaws", types: { Item: true } },
  consumeSource: { derived: true, label: "TERIOCK.ABILITY.PANELS.consumeSource.label", types: {} },
  grantOnly: { derived: true, label: "TERIOCK.ABILITY.FIELDS.grantOnly.label", types: {} },
  grantUse: { derived: true, label: "TERIOCK.ABILITY.FIELDS.grantUse.label", types: {} },
  scoreUpgrade: { derived: true, label: "TERIOCK.ABILITY.FIELDS.upgrades.score.label", types: {} },
  competenceUpgrade: { derived: true, label: "TERIOCK.ABILITY.FIELDS.upgrades.competence.label", types: {} },
  style: { derived: true, label: "TERIOCK.ARMAMENT.FIELDS.style.label", types: {} },
  tradecraft: { derived: true, label: "TERIOCK.FLUENCY.FIELDS.tradecraft.label", types: {} },
};

export default sectionConfig;

preLocalizeObject("CONFIG.section", { key: "label" });
