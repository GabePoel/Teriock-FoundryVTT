import { preLocalizeObject } from "../../helpers/localization.mjs";
import commandConfig from "./command-config.mjs";

const booleanTypes = ["upgrade", "downgrade", "override"];
const simpleTypes = ["add", "subtract", ...booleanTypes];
const numericalTypes = [...simpleTypes, "multiply"];
const formulaTypes = [...numericalTypes, "boost", "substitute"];
const slugTypes = [...formulaTypes, "typeAdd", "typeRemove", "typeSet"];

/** @satisfies {Record<string, Teriock.Config.ChangeTargetEntry>} */
const targets = {
  ability: { child: true, context: "ability", label: "TYPES.ActiveEffect.abilities" },
  actor: { context: "actor", label: "DOCUMENT.Actor" },
  applied: { context: "document", label: "TERIOCK.EFFECT.CHANGES.TARGETS.applied", suppressible: true },
  armament: { child: true, context: "armament", label: "TYPES.Item.armaments" },
  item: { context: "document", label: "DOCUMENT.Item", suppressible: true },
  self: { context: "document", label: "TERIOCK.EFFECT.CHANGES.TARGETS.self", suppressible: true },
  token: { context: "actor", label: "DOCUMENT.Token" },
};

const groups = {
  boosts: "TERIOCK.EFFECT.CHANGES.GROUPS.boosts",
  costs: "TERIOCK.EFFECT.CHANGES.GROUPS.costs",
  damage: "TERIOCK.ARMAMENT.FIELDS.damage.label",
  defense: "TERIOCK.EFFECT.CHANGES.GROUPS.defense",
  offense: "TERIOCK.EFFECT.CHANGES.GROUPS.offense",
  range: "TERIOCK.ARMAMENT.FIELDS.range.label",
};

/** @type {Record<string, Teriock.Config.ChildChangePathEntry>} */
const paths = {
  "system.attackPenalty": {
    group: "offense",
    initial: true,
    label: "TERIOCK.ATTACK.FIELDS.attackPenalty.label",
    targets: ["ability", "armament"],
    types: formulaTypes,
  },
  "system.av.bonus": {
    group: "defense",
    label: "TERIOCK.ARMAMENT.FIELDS.av.raw.label",
    targets: ["armament"],
    types: simpleTypes,
  },
  /** @category Boosting */
  "system.boosts.*": {
    group: "boosts",
    label: "TERIOCK.CHILD.FIELDS.boosts.all",
    targets: ["ability", "armament"],
    types: formulaTypes,
  },
  "system.bv.bonus": {
    group: "defense",
    label: "TERIOCK.ARMAMENT.FIELDS.bv.raw.label",
    targets: ["armament"],
    types: simpleTypes,
  },
  "system.costs.tweaks.adept": {
    group: "costs",
    label: "TERIOCK.COST.TWEAKS.adept",
    targets: ["ability"],
    types: numericalTypes,
  },
  "system.costs.tweaks.inept": {
    group: "costs",
    label: "TERIOCK.COST.TWEAKS.inept",
    targets: ["ability"],
    types: numericalTypes,
  },
  "system.damage.*": {
    group: "damage",
    label: "TERIOCK.ARMAMENT.FIELDS.damage.all",
    targets: ["armament"],
    types: slugTypes,
  },
  "system.damage.base": {
    group: "damage",
    label: "TERIOCK.ARMAMENT.FIELDS.damage.base.label",
    targets: ["armament"],
    types: slugTypes,
  },
  "system.damage.twoHanded": {
    group: "damage",
    label: "TERIOCK.ARMAMENT.FIELDS.damage.twoHanded.label",
    targets: ["armament"],
    types: slugTypes,
  },
  "system.hitBonus": {
    group: "offense",
    label: "TERIOCK.ATTACK.FIELDS.hitBonus.label",
    targets: ["ability", "armament"],
    types: formulaTypes,
  },
  "system.piercing.raw": {
    group: "offense",
    label: "TERIOCK.PIERCING.FIELDS.raw.label",
    targets: ["ability", "armament"],
    types: simpleTypes,
  },
  "system.range.*.raw": {
    group: "range",
    label: "TERIOCK.ARMAMENT.FIELDS.range.all",
    targets: ["armament"],
    types: formulaTypes,
  },
  "system.range.long.raw": {
    group: "range",
    label: "TERIOCK.ARMAMENT.FIELDS.range.long.label",
    targets: ["armament"],
    types: formulaTypes,
  },
  "system.range.reach.raw": {
    group: "range",
    label: "TERIOCK.ARMAMENT.FIELDS.range.reach.label",
    targets: ["armament"],
    types: formulaTypes,
  },
  "system.range.short.raw": {
    group: "range",
    label: "TERIOCK.ARMAMENT.FIELDS.range.short.raw.label",
    targets: ["armament"],
    types: formulaTypes,
  },
  "system.spellTurning": {
    group: "defense",
    label: "TERIOCK.ARMAMENT.FIELDS.spellTurning.label",
    targets: ["armament"],
    types: booleanTypes,
  },
  "system.vitals": {
    group: "offense",
    label: "TERIOCK.ARMAMENT.FIELDS.vitals.label",
    targets: ["armament"],
    types: booleanTypes,
  },
  "system.warded": {
    group: "offense",
    label: "TERIOCK.ATTACK.FIELDS.warded.label",
    targets: ["ability", "armament"],
    types: booleanTypes,
  },
  ...Object.fromEntries(
    Object.entries(commandConfig).filter(([_k, v]) => v.numeric).map(([k, v]) => {
      return [`system.boosts.${k}`, {
        group: "boosts",
        label: v.label,
        targets: ["ability", "armament"],
        types: formulaTypes,
      }];
    }),
  ),
};

const child = { groups, paths };

// no sort
const phase = {
  initial: { hint: "EFFECT.CHANGES.PHASES.initial.hint", label: "EFFECT.CHANGES.PHASES.initial.label" },
  setup: {
    appliedByActor: true,
    appliesToChildren: true,
    hint: "TERIOCK.EFFECT.CHANGES.PHASES.setup.hint",
    label: "TERIOCK.EFFECT.CHANGES.PHASES.setup.label",
  },
  main: {
    appliedByActor: true,
    appliesToChildren: true,
    default: true,
    hint: "TERIOCK.EFFECT.CHANGES.PHASES.main.hint",
    label: "TERIOCK.EFFECT.CHANGES.PHASES.main.label",
  },
  final: { appliedByActor: true, hint: "EFFECT.CHANGES.PHASES.final.hint", label: "EFFECT.CHANGES.PHASES.final.label" },
};

// no sort
export const typeGroups = {
  arithmetic: "TERIOCK.EFFECT.CHANGES.TYPE_GROUPS.arithmetic",
  replacement: "TERIOCK.EFFECT.CHANGES.TYPE_GROUPS.replacement",
  formula: "TERIOCK.EFFECT.CHANGES.TYPE_GROUPS.formula",
  slugs: "TERIOCK.EFFECT.CHANGES.TYPE_GROUPS.slugs",
  other: "TERIOCK.EFFECT.CHANGES.TYPE_GROUPS.other",
};

const slugsField = () => new teriock.data.fields.ExtendedSetField(new teriock.data.fields.SlugField());

/** @satisfies {Record<string, Teriock.Config.ChangeTypeEntry>} */
const types = {
  ...Object.fromEntries(
    simpleTypes.map(
      type => [type, {
        defaultPriority: CONST.ACTIVE_EFFECT_CHANGE_TYPES[type],
        group: booleanTypes.includes(type) ? "replacement" : "arithmetic",
        label: `EFFECT.CHANGES.TYPES.${type}`,
        value: () => new teriock.data.fields.FormulaField(),
      }]
    ),
  ),
  /** @category Boosting */
  boost: {
    defaultPriority: 60,
    group: "formula",
    label: "TERIOCK.EFFECT.CHANGES.TYPES.boost",
    value: () => new teriock.data.fields.FormulaField(),
  },
  multiply: {
    defaultPriority: CONST.ACTIVE_EFFECT_CHANGE_TYPES.multiply,
    group: "arithmetic",
    label: "EFFECT.CHANGES.TYPES.multiply",
    value: () => new teriock.data.fields.FormulaField({ deterministic: true }),
  },
  substitute: {
    defaultPriority: 70,
    group: "formula",
    label: "TERIOCK.EFFECT.CHANGES.TYPES.substitute",
    value: () => new teriock.data.fields.FormulaField({ placeholder: "@base" }),
  },
  typeAdd: { defaultPriority: 15, group: "slugs", label: "TERIOCK.EFFECT.CHANGES.TYPES.typeAdd", value: slugsField },
  typeRemove: {
    defaultPriority: 15,
    group: "slugs",
    label: "TERIOCK.EFFECT.CHANGES.TYPES.typeRemove",
    value: slugsField,
  },
  typeSet: { defaultPriority: 45, group: "slugs", label: "TERIOCK.EFFECT.CHANGES.TYPES.typeSet", value: slugsField },
};

const defaultPhase = Object.entries(phase).find(([_k, v]) => v.default)[0];

const tokenPhase = "initial";

export default { child, defaultPhase, phase, targets, tokenPhase, typeGroups, types };

preLocalizeObject("CONFIG.change.child.groups");
preLocalizeObject("CONFIG.change.child.paths", { key: "label", sort: true });
preLocalizeObject("CONFIG.change.targets", { key: "label" });
preLocalizeObject("CONFIG.change.phase", { keys: ["hint", "label"] });
preLocalizeObject("CONFIG.change.typeGroups");
preLocalizeObject("CONFIG.change.types", { keys: ["label"] });
