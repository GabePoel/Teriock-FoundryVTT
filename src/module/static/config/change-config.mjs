import { preLocalizeObject } from "../../helpers/localization.mjs";
import commandConfig from "./command-config.mjs";

const booleanTypes = ["upgrade", "downgrade", "override"];
const simpleTypes = ["add", "subtract", ...booleanTypes];
const numericalTypes = [...simpleTypes, "multiply"];
const formulaTypes = [...numericalTypes, "boost", "substitute"];
const slugTypes = [...formulaTypes, "typeAdd", "typeRemove", "typeSet"];

/** @type {Record<string, string[]>} */
const typeSubsets = {
  boolean: booleanTypes,
  formula: formulaTypes,
  numerical: numericalTypes,
  simple: simpleTypes,
  slug: slugTypes,
};

/** @enum {Teriock.Config.ChildChangeTargetEntry} */
const childTargets = {
  ability: { initial: true, label: "TERIOCK.DOCUMENTS.ActiveEffect.ability.plural" },
  armament: { label: "TERIOCK.DOCUMENTS.Item.armament.plural" },
};

const groups = {
  boosts: "TERIOCK.TERMS.ChangeGroups.boosts",
  costs: "TERIOCK.TERMS.ChangeGroups.costs",
  damage: "TERIOCK.SYSTEMS.Armament.FIELDS.damage.label",
  defense: "TERIOCK.TERMS.ChangeGroups.defense",
  offense: "TERIOCK.TERMS.ChangeGroups.offense",
  range: "TERIOCK.SYSTEMS.Armament.FIELDS.range.label",
};

/** @type {Record<string, Teriock.Config.ChildChangePathEntry>} */
const paths = {
  "system.attackPenalty": {
    group: "offense",
    initial: true,
    label: "TERIOCK.SYSTEMS.Attack.FIELDS.attackPenalty.label",
    targets: ["ability", "armament"],
    types: typeSubsets.formula,
  },
  "system.av.bonus": {
    group: "defense",
    label: "TERIOCK.SYSTEMS.Armament.FIELDS.av.raw.label",
    targets: ["armament"],
    types: typeSubsets.simple,
  },
  /** @category Boosting */
  "system.boosts.*": {
    group: "boosts",
    label: "TERIOCK.SYSTEMS.Child.FIELDS.boosts.all",
    targets: ["ability", "armament"],
    types: typeSubsets.formula,
  },
  "system.bv.bonus": {
    group: "defense",
    label: "TERIOCK.SYSTEMS.Armament.FIELDS.bv.raw.label",
    targets: ["armament"],
    types: typeSubsets.simple,
  },
  "system.costs.tweaks.adept": {
    group: "costs",
    label: "TERIOCK.COSTS.Tweaks.adept",
    targets: ["ability"],
    types: typeSubsets.numerical,
  },
  "system.costs.tweaks.inept": {
    group: "costs",
    label: "TERIOCK.COSTS.Tweaks.inept",
    targets: ["ability"],
    types: typeSubsets.numerical,
  },
  "system.damage.*": {
    group: "damage",
    label: "TERIOCK.SYSTEMS.Armament.FIELDS.damage.all",
    targets: ["armament"],
    types: typeSubsets.slug,
  },
  "system.damage.base": {
    group: "damage",
    label: "TERIOCK.SYSTEMS.Armament.FIELDS.damage.base.label",
    targets: ["armament"],
    types: typeSubsets.slug,
  },
  "system.damage.twoHanded": {
    group: "damage",
    label: "TERIOCK.SYSTEMS.Armament.FIELDS.damage.twoHanded.label",
    targets: ["armament"],
    types: typeSubsets.slug,
  },
  "system.hitBonus": {
    group: "offense",
    label: "TERIOCK.SYSTEMS.Attack.FIELDS.hitBonus.label",
    targets: ["ability", "armament"],
    types: typeSubsets.formula,
  },
  "system.piercing.raw": {
    group: "offense",
    label: "TERIOCK.MODELS.Piercing.FIELDS.raw.label",
    targets: ["ability", "armament"],
    types: typeSubsets.simple,
  },
  "system.range.*.raw": {
    group: "range",
    label: "TERIOCK.SYSTEMS.Armament.FIELDS.range.all",
    targets: ["armament"],
    types: typeSubsets.formula,
  },
  "system.range.long.raw": {
    group: "range",
    label: "TERIOCK.SYSTEMS.Armament.FIELDS.range.long.label",
    targets: ["armament"],
    types: typeSubsets.formula,
  },
  "system.range.reach.raw": {
    group: "range",
    label: "TERIOCK.SYSTEMS.Armament.FIELDS.range.reach.label",
    targets: ["armament"],
    types: typeSubsets.formula,
  },
  "system.range.short.raw": {
    group: "range",
    label: "TERIOCK.SYSTEMS.Armament.FIELDS.range.short.raw.label",
    targets: ["armament"],
    types: typeSubsets.formula,
  },
  "system.spellTurning": {
    group: "defense",
    label: "TERIOCK.SYSTEMS.Armament.FIELDS.spellTurning.label",
    targets: ["armament"],
    types: typeSubsets.boolean,
  },
  "system.vitals": {
    group: "offense",
    label: "TERIOCK.SYSTEMS.Armament.FIELDS.vitals.label",
    targets: ["armament"],
    types: typeSubsets.boolean,
  },
  "system.warded": {
    group: "offense",
    label: "TERIOCK.SYSTEMS.Attack.FIELDS.warded.label",
    targets: ["ability", "armament"],
    types: typeSubsets.boolean,
  },
  ...Object.fromEntries(
    Object.entries(commandConfig).filter(([_k, v]) => v.numeric).map(([k, v]) => {
      return [`system.boosts.${k}`, {
        group: "boosts",
        label: v.label,
        targets: ["ability", "armament"],
        types: typeSubsets.formula,
      }];
    }),
  ),
};

const child = { groups, paths, targets: childTargets, typeSubsets };

// no sort
const phase = {
  initial: { hint: "EFFECT.CHANGES.PHASES.initial.hint", label: "EFFECT.CHANGES.PHASES.initial.label" },
  setup: {
    appliedByActor: true,
    appliesToChildren: true,
    hint: "TERIOCK.CHANGES.Phase.setup.hint",
    label: "TERIOCK.CHANGES.Phase.setup.label",
  },
  main: {
    appliedByActor: true,
    appliesToChildren: true,
    default: true,
    hint: "TERIOCK.CHANGES.Phase.main.hint",
    label: "TERIOCK.CHANGES.Phase.main.label",
  },
  final: { appliedByActor: true, hint: "EFFECT.CHANGES.PHASES.final.hint", label: "EFFECT.CHANGES.PHASES.final.label" },
};

// no sort
export const typeGroups = {
  arithmetic: "TERIOCK.CHANGES.TypeGroup.arithmetic",
  replacement: "TERIOCK.CHANGES.TypeGroup.replacement",
  formula: "TERIOCK.CHANGES.TypeGroup.formula",
  slugs: "TERIOCK.CHANGES.TypeGroup.slugs",
  other: "TERIOCK.CHANGES.TypeGroup.other",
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
    label: "TERIOCK.CHANGES.Type.boost",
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
    label: "TERIOCK.CHANGES.Type.substitute",
    value: () => new teriock.data.fields.FormulaField({ placeholder: "@base" }),
  },
  typeAdd: { defaultPriority: 15, group: "slugs", label: "TERIOCK.CHANGES.Type.typeAdd", value: slugsField },
  typeRemove: { defaultPriority: 15, group: "slugs", label: "TERIOCK.CHANGES.Type.typeRemove", value: slugsField },
  typeSet: { defaultPriority: 45, group: "slugs", label: "TERIOCK.CHANGES.Type.typeSet", value: slugsField },
};

const parentTargets = {
  actor: "DOCUMENT.Actor",
  applied: "TERIOCK.CHANGES.Target.applied",
  item: "DOCUMENT.Item",
  self: "TERIOCK.CHANGES.Target.self",
  token: "DOCUMENT.Token",
};

const parent = { targets: parentTargets };

const defaultPhase = Object.entries(phase).find(([_k, v]) => v.default)[0];

const tokenPhase = "initial";

export default { child, defaultPhase, parent, phase, tokenPhase, typeGroups, types };

preLocalizeObject("CONFIG.change.child.groups");
preLocalizeObject("CONFIG.change.child.paths", { key: "label", sort: true });
preLocalizeObject("CONFIG.change.parent.targets");
preLocalizeObject("CONFIG.change.phase", { keys: ["hint", "label"] });
preLocalizeObject("CONFIG.change.typeGroups");
preLocalizeObject("CONFIG.change.types", { keys: ["label"] });
