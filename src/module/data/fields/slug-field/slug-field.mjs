import { HTMLSlugInputElement, HTMLSlugTagsElement } from "../../../applications/elements/_module.mjs";
import SuggestionsField from "../suggestions-field/suggestions-field.mjs";
import { validateSlug } from "../tools/validators.mjs";

/**
 * @import { FormInputConfig, StringFieldInputConfig, StringFieldOptions } from "@common/data/_types.mjs";
 */

/**
 * A special {@link SuggestionsField} for a {@link Slug}.
 * @category Identifiers
 */
export default class SlugField extends SuggestionsField {
  /** @inheritDoc */
  static get _defaults() {
    return foundry.utils.mergeObject(super._defaults, { blank: true, generate: null, nullable: true });
  }

  /**
   * @inheritDoc
   * @param {FormInputConfig & StringFieldInputConfig & StringFieldOptions &  Teriock.Fields._SlugFieldOptions} config
   */
  _toInput(config) {
    config.generate ??= this.generate;
    const input = super._toInput(config);
    if (input instanceof HTMLSelectElement) { return input; }
    return config.single ? HTMLSlugInputElement.create(config) : HTMLSlugTagsElement.create(config);
  }

  /** @inheritDoc */
  _validateType(value) {
    if (!validateSlug(value, { strict: !this.nullable })) {
      throw new Error(_loc("TERIOCK.SYSTEMS.Identifier.FIELDS.slug.validationError"));
    }
    return super._validateType(value);
  }

  /** @inheritDoc */
  clean(value, options, _state) {
    if (value === "") { value = null; }
    return super.clean(value, options, _state);
  }
}
