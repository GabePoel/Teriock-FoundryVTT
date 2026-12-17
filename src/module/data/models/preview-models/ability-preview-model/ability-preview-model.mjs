import { objectMap } from "../../../../utils/_module.mjs";
import { FormulaField, TernaryField } from "../../../fields/_module.mjs";
import { choiceSetField } from "../../../fields/tools/builders.mjs";
import MetaphysicsPreviewModel from "../metaphysics-preview-model/metaphysics-preview-model.mjs";

const { fields } = foundry.data;

/**
 * @inheritDoc
 * @see {AbilitySystem}
 */
export default class AbilityPreviewModel extends MetaphysicsPreviewModel {
  /** @inheritDoc */
  static defineFilters() {
    return Object.assign(super.defineFilters(), {
      basic: new TernaryField({ label: "TERIOCK.SYSTEMS.Ability.FIELDS.basic.label" }),
      costs: new fields.SchemaField({
        components: new fields.SchemaField(objectMap(TERIOCK.CONFIG.cost.components.keys, (c) =>
          new TernaryField({ label: _loc("TERIOCK.COSTS.Long.component", { key: _loc(c) }) }))),
        primary: new fields.SchemaField(objectMap(TERIOCK.CONFIG.stat, (c) =>
          new TernaryField({ label: _loc("TERIOCK.COSTS.Long.primary", { key: _loc(c.label) }) }))),
        tweaks: new fields.SchemaField(objectMap(TERIOCK.CONFIG.cost.tweaks, (c) =>
          new TernaryField({ label: c.label }))),
      }),
      delivery: choiceSetField(TERIOCK.CONFIG.ability.delivery, {
        label: "TERIOCK.SYSTEMS.Ability.FIELDS.delivery.label",
      }),
      expansion: choiceSetField(TERIOCK.CONFIG.ability.expansion, {
        label: "TERIOCK.SYSTEMS.Ability.FIELDS.expansion.label",
      }),
      heightenable: new TernaryField({ label: "TERIOCK.SYSTEMS.Ability.FIELDS.heightenable.label" }),
      interaction: choiceSetField(TERIOCK.CONFIG.ability.interaction, {
        label: "TERIOCK.SYSTEMS.Ability.FIELDS.interaction.label",
      }),
      invoked: new TernaryField({ label: "TERIOCK.SYSTEMS.Ability.FIELDS.invoked.label" }),
      maneuver: choiceSetField(TERIOCK.CONFIG.ability.maneuver, {
        label: "TERIOCK.SYSTEMS.Ability.FIELDS.maneuver.label",
      }),
      ritual: new TernaryField({ label: "TERIOCK.SYSTEMS.Ability.FIELDS.ritual.label" }),
      rotator: new TernaryField({ label: "TERIOCK.SYSTEMS.Ability.FIELDS.rotator.label" }),
      skill: new TernaryField({ label: "TERIOCK.SYSTEMS.Ability.FIELDS.skill.label" }),
      spell: new TernaryField({ label: "TERIOCK.SYSTEMS.Ability.FIELDS.spell.label" }),
      standard: new TernaryField({ label: "TERIOCK.SYSTEMS.Ability.FIELDS.standard.label" }),
      sustained: new TernaryField({ label: "TERIOCK.SYSTEMS.Ability.FIELDS.sustained.label" }),
      targets: choiceSetField(TERIOCK.CONFIG.ability.targets, {
        label: "TERIOCK.SYSTEMS.Ability.FIELDS.targets.label",
      }),
    });
  }

  /**
   * Whether an ability passes the cost, component, and tweak filters.
   * @param {TeriockActiveEffect<"ability">} document
   * @returns {boolean}
   */
  #checkCostFilters(document) {
    const costs = document.system.costs;
    const filters = this.filters.costs;
    for (const key of Object.keys(filters.primary)) {
      const cost = costs?.primary?.[key];
      const exists = FormulaField.exists(cost?.formula) || document.system.hasSection(`cost${key.capitalize()}`);
      if (!this._checkTernaryFilter(filters.primary[key], exists)) {
        return false;
      }
    }
    for (const key of Object.keys(filters.components)) {
      if (!this._checkTernaryFilter(filters.components[key], costs?.components?.[key]?.type)) { return false; }
    }
    for (const key of Object.keys(filters.tweaks)) {
      if (!this._checkTernaryFilter(filters.tweaks[key], costs?.tweaks?.[key])) { return false; }
    }
    return true;
  }

  /** @inheritDoc */
  get _formPathsSelect() {
    return [
      ...super._formPathsSelect,
      "filters.interaction",
      "filters.maneuver",
      "filters.delivery",
      "filters.expansion",
      "filters.targets",
    ];
  }

  /** @inheritDoc */
  get _formPathsTernary() {
    return [
      ...super._formPathsTernary,
      "filters.basic",
      "filters.standard",
      "filters.spell",
      "filters.skill",
      "filters.ritual",
      "filters.rotator",
      "filters.sustained",
      "filters.invoked",
      "filters.heightenable",
      ...this._formPathsTernaryCosts,
    ];
  }

  /**
   * Cost ternary form paths.
   * @returns {string[]}
   */
  get _formPathsTernaryCosts() {
    return [
      ...Object.keys(TERIOCK.CONFIG.stat).map((k) => `filters.costs.primary.${k}`),
      ...Object.keys(TERIOCK.CONFIG.cost.components.keys).map((k) => `filters.costs.components.${k}`),
      ...Object.keys(TERIOCK.CONFIG.cost.tweaks).map((k) => `filters.costs.tweaks.${k}`),
    ];
  }

  /**
   * @inheritDoc
   * @param {TeriockActiveEffect<"ability">[]} documents
   * @returns {Generator<TeriockActiveEffect<"ability">, void, void>}
   */
  *filterDocuments(documents) {
    for (const document of super.filterDocuments(documents)) {
      if (
        this._checkTernaryFilter(this.filters.basic, document.system.basic)
        && this._checkTernaryFilter(this.filters.heightenable, document.system.heightenable)
        && this._checkTernaryFilter(this.filters.invoked, document.system.invoked)
        && this._checkTernaryFilter(this.filters.ritual, document.system.ritual)
        && this._checkTernaryFilter(this.filters.rotator, document.system.rotator)
        && this._checkTernaryFilter(this.filters.skill, document.system.skill)
        && this._checkTernaryFilter(this.filters.spell, document.system.spell)
        && this._checkTernaryFilter(this.filters.standard, document.system.standard)
        && this._checkTernaryFilter(this.filters.sustained, document.system.sustained)
        && this._checkValueFilter(this.filters.delivery, document.system.delivery)
        && this._checkValueFilter(this.filters.expansion, document.system.expansion.type)
        && this._checkValueFilter(this.filters.interaction, document.system.interaction)
        && this._checkValueFilter(this.filters.maneuver, document.system.maneuver)
        && this._checkValueFilter(this.filters.targets, document.system.targets)
        && this.#checkCostFilters(document)
      ) {
        yield document;
      }
    }
  }
}
