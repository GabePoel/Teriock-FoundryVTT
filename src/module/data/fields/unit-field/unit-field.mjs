import { HTMLUnitInputElement } from "../../../applications/elements/_module.mjs";
import FormulaField from "../formula-field/formula-field.mjs";

const { EmbeddedDataField } = foundry.data.fields;

/**
 * @import { DataModel } from "@common/abstract/_module.mjs";
 * @import BaseUnitModel from "../../models/unit-models/base-unit-model/base-unit-model.mjs";
 */

/**
 * Change types with values assumed to be in the base unit.
 * @type {Set<string>}
 */
const BASE_UNIT_CHANGE_TYPES = new Set(["add", "downgrade", "override", "subtract", "upgrade"]);

/**
 * Special case {@link EmbeddedDataField} for a {@link BaseUnitModel}.
 */
export default class UnitField extends EmbeddedDataField {
  /** @inheritDoc */
  static get _defaults() {
    return Object.assign(super._defaults, { earth: false });
  }

  /** @inheritDoc */
  _cast(value) {
    return super._cast(typeof value === "number" ? this.model.castNumber(value) : value);
  }

  /** @inheritDoc */
  _toInput(config) {
    const { name, placeholder: _placeholder, value, ...options } = config;
    return HTMLUnitInputElement.create({
      ...options,
      finite: this.model.finiteChoiceEntries.map(e => e.id),
      name,
      raw: this.fields.raw.toInput({ ...options, value: value?.raw }),
      unit: this.fields.unit.toInput({ ...options, value: value?.unit }),
    });
  }

  /** @inheritDoc */
  applyChange(value, model, change, options = {}) {
    if (!this.canApplyChange(value, model)) { return undefined; }
    // Quantities are assumed to be in the model's base
    const conversion = value.conversion;
    if (BASE_UNIT_CHANGE_TYPES.has(change.type) && conversion !== 1) {
      const changeValue = this.model.metadata.formula
        ? FormulaField.multiply(String(change.value), String(1 / conversion))
        : Number(change.value) / conversion;
      change = { ...change, value: changeValue };
    }
    value.raw = this.fields.raw.applyChange(value.raw, model, change, options);
    return value;
  }

  /**
   * Whether changes can be applied.
   * @param {BaseUnitModel} value
   * @param {DataModel} model
   * @returns {boolean}
   */
  canApplyChange(value, model) {
    return value?.unitType === "finite" && !this.isFixed(model);
  }

  /**
   * Whether this field is fixed.
   * @param {DataModel} model
   * @returns {boolean}
   */
  isFixed(model) {
    return Boolean(foundry.utils.getProperty(model, TERIOCK.CONFIG.path.fixed.fieldPath)?.has(this.fieldPath));
  }
}
