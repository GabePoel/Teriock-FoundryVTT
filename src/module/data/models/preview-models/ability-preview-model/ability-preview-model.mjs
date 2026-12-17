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
      ...objectMap(TERIOCK.CONFIG.ability.provisions, label => new TernaryField({ label })),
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
      interaction: choiceSetField(TERIOCK.CONFIG.ability.interaction, {
        label: "TERIOCK.SYSTEMS.Ability.FIELDS.interaction.label",
      }),
      maneuver: choiceSetField(TERIOCK.CONFIG.ability.maneuver, {
        label: "TERIOCK.SYSTEMS.Ability.FIELDS.maneuver.label",
      }),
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
      const exists = FormulaField.exists(cost) || document.system.hasSection(`cost${key.capitalize()}`);
      if (!this._checkTernaryFilter(filters.primary[key], exists)) {
        return false;
      }
    }
    for (const key of Object.keys(filters.components)) {
      if (!this._checkTernaryFilter(filters.components[key], costs?.components?.has(key))) { return false; }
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
      ...Object.keys(TERIOCK.CONFIG.ability.provisions).map(k => `filters.${k}`),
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
        Object.keys(TERIOCK.CONFIG.ability.provisions).every(k =>
          this._checkTernaryFilter(this.filters[k], document.system.provisions.has(k))
        )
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
