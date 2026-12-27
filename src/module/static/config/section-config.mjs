import { preLocalizeObject } from "../../helpers/localization.mjs";
import costConfig from "./cost-config.mjs";
import statConfig from "./stat-config.mjs";

/**
 * A result section.
 * @param {string} key
 * @returns {Teriock.Config.SectionEntry}
 */
function resultSection(key) {
  return { group: "results", label: `TERIOCK.EDITOR.SECTIONS.${key}`, migrationPath: `system.results.${key}` };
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
    migrationPath: "system.elderSorceryIncant",
    title: s => s?.elements?.size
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
      migrationPath: `system.costs.primary.${k}.description`,
    }]),
  ),
  ...Object.fromEntries(
    Object.entries(costConfig.components.keys).map((
      [k, v],
    ) => [`component${k.capitalize()}`, {
      group: "components",
      label: "TERIOCK.COST.NamedComponents",
      labelData: { key: v },
      migrationPath: `system.costs.components.${k}.description`,
    }]),
  ),
  trigger: { group: "execution", label: "TERIOCK.EDITOR.SECTIONS.trigger", migrationPath: "system.trigger" },
  requirements: {
    group: "execution",
    label: "TERIOCK.EDITOR.SECTIONS.requirements",
    migrationPath: "system.requirements",
  },
  improvement: { group: "adjustments", label: "TERIOCK.EDITOR.SECTIONS.improvement" },
  limitation: { group: "adjustments", label: "TERIOCK.EDITOR.SECTIONS.limitation" },
  ...Object.fromEntries(
    Object.entries(statConfig).filter(([, v]) => v.pool?.enabled).map((
      [k, v],
    ) => [`${k}Increase`, {
      group: "scaling",
      label: "TERIOCK.EDITOR.SECTIONS.poolIncrease",
      labelData: { key: v.label },
      migrationPath: `system.${k}Increase`,
    }]),
  ),
  attributeIncrease: {
    group: "scaling",
    label: "TERIOCK.EDITOR.SECTIONS.attributeIncrease",
    migrationPath: "system.attributeIncrease",
  },
  innateRanks: { group: "general", label: "TERIOCK.EDITOR.SECTIONS.innateRanks", migrationPath: "system.innateRanks" },
  appearance: { group: "general", label: "TERIOCK.EDITOR.SECTIONS.appearance", migrationPath: "system.appearance" },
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
    migrationPath: "system.overview.proficient",
  },
  fluent: { group: "competence", label: "TERIOCK.EDITOR.SECTIONS.fluent", migrationPath: "system.overview.fluent" },
  heightened: { group: "execution", label: "TERIOCK.EDITOR.SECTIONS.heightened", migrationPath: "system.heightened" },
  endCondition: {
    group: "execution",
    label: "TERIOCK.EDITOR.SECTIONS.endCondition",
    migrationPath: "system.endCondition",
  },
  flaws: { group: "general", label: "TERIOCK.EDITOR.SECTIONS.flaws", migrationPath: "system.flaws" },
  consumeSource: { derived: true, label: "TERIOCK.ABILITY.PANELS.consumeSource.label" },
  grantOnly: { derived: true, label: "TERIOCK.ABILITY.FIELDS.grantOnly.label" },
  grantUse: { derived: true, label: "TERIOCK.ABILITY.FIELDS.grantUse.label" },
  scoreUpgrade: { derived: true, label: "TERIOCK.ABILITY.FIELDS.upgrades.score.label" },
  competenceUpgrade: { derived: true, label: "TERIOCK.ABILITY.FIELDS.upgrades.competence.label" },
  style: { derived: true, label: "TERIOCK.ARMAMENT.FIELDS.style.label" },
  tradecraft: { derived: true, label: "TERIOCK.FLUENCY.FIELDS.tradecraft.label" },
};

export default sectionConfig;

preLocalizeObject("CONFIG.section", { key: "label" });
