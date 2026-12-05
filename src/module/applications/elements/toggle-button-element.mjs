import { createElement, makeIconElement } from "../../utils/_module.mjs";

const { AbstractFormInputElement } = foundry.applications.elements;

/**
 * @import { FormInputConfig } from "@common/data/_types.mjs";
 */

/**
 * A two-state toggle control that behaves like a checkbox but looks like a button. Clicking the button toggles between
 * `true` and `false`. Button is highlighted when `true` and is boring and lame when `false`.
 */
export default class HTMLToggleButtonElement extends AbstractFormInputElement {
  /** @inheritDoc */
  static tagName = "toggle-button";

  /**
   * Create an HTMLToggleButtonElement from a form input config.
   * @param {FormInputConfig<boolean> & { icon?: string }} config
   * @returns {HTMLToggleButtonElement}
   */
  static create(config) {
    const el = createElement(this.tagName, { icon: config.icon, value: String(Boolean(config.value)) });
    foundry.applications.fields.setInputAttributes(el, config);
    return el;
  }

  /** @type {boolean} */
  _value = false;

  /** @inheritDoc */
  _buildElements() {
    this._primaryInput = createElement("button", { type: "button" });
    const icon = this.getAttribute("icon");
    if (icon) { this._primaryInput.appendChild(makeIconElement(icon, "button")); }
    return [this._primaryInput];
  }

  /** @inheritDoc */
  _onClick() {
    if (!this.disabled) { this.value = !this._value; }
  }

  /** @inheritDoc */
  _refresh() {
    const attr = this.getAttribute("value");
    if (attr !== null) {
      this._setValue(attr);
      this.removeAttribute("value");
    }
    if (this._primaryInput) { this._primaryInput.value = String(this._value); }
  }

  /** @inheritDoc */
  _setValue(value) {
    this._value = value === true || value === "true";
  }

  /** @inheritDoc */
  _toggleDisabled(disabled) {
    this._primaryInput.disabled = disabled;
  }
}
