import { HTMLSlugInputElement, HTMLSlugTagsElement } from "../../../applications/elements/_module.mjs";
import SuggestionField from "../suggestion-field/suggestion-field.mjs";
import { validateSlug } from "../tools/validators.mjs";

/**
 * @import { FormInputConfig, StringFieldInputConfig, StringFieldOptions } from "@common/data/_types.mjs";
 */

/**
 * A special {@link SuggestionField} for a {@link Slug}.
 * @category Identifiers
 */
export default class SlugField extends SuggestionField {
  /** @inheritDoc */
  static inputElementClass = HTMLSlugInputElement;

  /** @inheritDoc */
  static tagsElementClass = HTMLSlugTagsElement;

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
    return super._toInput(config);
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
