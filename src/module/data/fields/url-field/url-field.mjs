import { HTMLURLInputElement } from "../../../applications/elements/_module.mjs";
import SuggestionField from "../suggestion-field/suggestion-field.mjs";

/**
 * @import { FormInputConfig, StringFieldInputConfig, StringFieldOptions } from "@common/data/_types.mjs";
 */

/**
 * A {@link SuggestionField} for a URL, or for a page title under a base URL.
 */
export default class URLField extends SuggestionField {
  /** @inheritDoc */
  static inputElementClass = HTMLURLInputElement;

  /** @inheritDoc */
  static get _defaults() {
    return foundry.utils.mergeObject(super._defaults, { base: undefined, initial: null, nullable: true });
  }

  /**
   * @inheritDoc
   * @param {FormInputConfig & StringFieldInputConfig & StringFieldOptions & Teriock.Fields._URLFieldOptions} config
   */
  _toInput(config) {
    config.base ??= this.base;
    return super._toInput(config);
  }

  /** @inheritDoc */
  _validateType(value) {
    if (value && !this.base && !URL.canParse(value)) { throw new Error(_loc("TERIOCK.FIELDS.URLField.invalid")); }
    return super._validateType(value);
  }
}
