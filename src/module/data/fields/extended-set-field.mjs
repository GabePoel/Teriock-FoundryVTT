import SuggestionsField from "./suggestions-field/suggestions-field.mjs";

const { SetField } = foundry.data.fields;

/**
 * A {@link SetField} that supports custom element inputs.
 */
export default class ExtendedSetField extends SetField {
  /** @inheritDoc */
  _toInput(config) {
    const element = this.element;
    if ((config.choices ?? element.choices) || !(element instanceof SuggestionsField)) {
      return super._toInput(config);
    }
    return element._toInput(Object.assign(config, { single: false }));
  }
}
