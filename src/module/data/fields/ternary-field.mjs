import { HTMLTernaryCheckboxElement } from "../../applications/elements/_module.mjs";

const { BooleanField } = foundry.data.fields;

/**
 * @import { FormInputConfig } from "@common/data/_types.mjs";
 */

/**
 * A nullable boolean field rendered as a three-state checkbox represented as `true`, `false`, or `null`.
 * Uses {@link HTMLTernaryCheckboxElement} for form input.
 */
export default class TernaryField extends BooleanField {
  /** @inheritDoc */
  static get _defaults() {
    return Object.assign(super._defaults, { initial: null, nullable: true });
  }

  /** @inheritdoc */
  _cast(value) {
    if (String(value) === "false") { return false; }
    if (String(value) === "true") { return true; }
    return null;
  }

  /**
   * @inheritDoc
   * @returns {HTMLTernaryCheckboxElement}
   */
  _toInput(config) {
    return HTMLTernaryCheckboxElement.create(config);
  }
}
