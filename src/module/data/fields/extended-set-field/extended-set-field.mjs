import SuggestionField from "../suggestion-field/suggestion-field.mjs";

const { SetField } = foundry.data.fields;

/**
 * A {@link SetField} that supports custom element inputs.
 */
export default class ExtendedSetField extends SetField {
  /** @inheritDoc */
  static get _defaults() {
    return Object.assign(super._defaults, { columns: undefined, inputType: undefined });
  }

  /** @inheritDoc */
  _applyChangeCustom(value, delta, model, change) {
    switch (change.type) {
      case "typeAdd":
        return this._applyChangeAdd(value, delta, model, change);
      case "typeRemove":
        return this._applyChangeSubtract(value, delta, model, change);
      case "typeSet":
        return delta;
      default:
        return super._applyChangeCustom(value, delta, model, change);
    }
  }

  /** @inheritDoc */
  _toInput(config) {
    const element = this.element;
    config.columns ??= this.columns;
    config.type ??= this.inputType;
    if ((config.choices ?? element.choices) || !(element instanceof SuggestionField)) {
      return super._toInput(config);
    }
    return element._toInput(Object.assign(config, { single: false }));
  }
}
