import { createElement } from "../../utils/_module.mjs";

const { AbstractFormInputElement } = foundry.applications.elements;

/**
 * @import { FormInputConfig } from "@common/data/_types.mjs";
 */

/**
 * A three-state checkbox representing `true`, `false`, or `null`.
 * Clicking cycles `null` -> `true` -> `false` -> `null`.
 */
export default class HTMLTernaryCheckboxElement extends AbstractFormInputElement {
  /** @inheritDoc */
  static tagName = "ternary-checkbox";

  /**
   * Create an HTMLTernaryCheckboxElement from a form input config.
   * @param {FormInputConfig<boolean|null>} config
   * @returns {HTMLTernaryCheckboxElement}
   */
  static create(config) {
    const el = document.createElement(this.tagName);
    el.setAttribute("value", String(config.value));
    foundry.applications.fields.setInputAttributes(el, config);
    return el;
  }

  /** @type {boolean|null} */
  _value = null;

  /** @inheritDoc */
  _activateListeners() {
    this._primaryInput.addEventListener("change", event => {
      event.stopPropagation();
      this.value = { false: null, null: true, true: false }[this._value];
    });
  }

  /** @inheritDoc */
  _buildElements() {
    this._primaryInput = createElement("input", { type: "checkbox" });
    return [this._primaryInput];
  }

  /** @inheritDoc */
  _onClick(event) {
    if (event.target === this) { this._primaryInput.click(); }
  }

  /** @inheritDoc */
  _refresh() {
    const attr = this.getAttribute("value");
    if (attr !== null) {
      this._setValue(attr);
      this.removeAttribute("value");
    }
    if (!this._primaryInput) { return; }
    this._primaryInput.checked = this._value === true;
    this._primaryInput.indeterminate = this._value === null;
  }

  /** @inheritDoc */
  _setValue(value) {
    this._value = { false: false, true: true }[value] ?? null;
  }

  /** @inheritDoc */
  _toggleDisabled(disabled) {
    this._primaryInput.disabled = disabled;
  }
}
