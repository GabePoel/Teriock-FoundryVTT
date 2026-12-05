import { HTMLIdentifierTagsElement } from "../../applications/elements/_module.mjs";
import SuggestionField from "./suggestion-field/suggestion-field.mjs";
import { validateIdentifier } from "./tools/validators.mjs";

/**
 * A special {@link SuggestionField} for an {@link Identifier}.
 * @category Identifiers
 */
export default class IdentifierField extends SuggestionField {
  /** @inheritDoc */
  static inputElementClass = HTMLIdentifierTagsElement;

  /** @inheritDoc */
  static tagsElementClass = HTMLIdentifierTagsElement;

  /** @inheritDoc */
  static get _defaults() {
    return foundry.utils.mergeObject(super._defaults, { blank: true, nullable: true });
  }

  /** @inheritDoc */
  _toInput(config) {
    config.typed = true;
    return super._toInput(config);
  }

  /** @inheritDoc */
  _validateType(value) {
    if (value == null || value === "") { return true; }
    if (!validateIdentifier(value, { types: this.types })) {
      const parsed = value.includes(":") ? value.split(":")[0] : null;
      if (!parsed) { throw new Error(_loc("TERIOCK.ELEMENTS.IDENTIFIER_TAGS.errorRequireType")); }
      if (this.types?.length) {
        throw new Error(
          _loc("TERIOCK.ELEMENTS.IDENTIFIER_TAGS.errorWrongType", {
            provided: parsed,
            required: this.types.join(", "),
          }),
        );
      }
      throw new Error(_loc("TERIOCK.ELEMENTS.IDENTIFIER_TAGS.errorRequireType"));
    }
  }

  /** @inheritDoc */
  clean(value, options, _state) {
    if (value === "") { value = null; }
    return super.clean(value, options, _state);
  }
}
