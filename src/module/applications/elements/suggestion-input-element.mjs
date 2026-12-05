import { AbstractSuggestionElement } from "./abstract/_module.mjs";

const { setInputAttributes } = foundry.applications.fields;

/**
 * @import { FormInputConfig } from "@common/data/_types.mjs";
 * @import { AutocompleteSuggestionsInputConfig } from "./abstract/abstract-suggestion-element.mjs";
 */

/**
 * A text input that offers suggestions without requiring them.
 */
export default class HTMLSuggestionInputElement extends AbstractSuggestionElement {
  /** @inheritDoc */
  static tagName = "suggestion-input";

  /**
   * Create an element using provided configuration data.
   * @param {FormInputConfig<string> & AutocompleteSuggestionsInputConfig} config
   * @returns {HTMLSuggestionInputElement}
   */
  static create(config) {
    const el = document.createElement(this.tagName);
    if (config.value != null) { el.setAttribute("value", String(config.value)); }
    setInputAttributes(el, config);
    this._appendSuggestions(el, config.options);
    return el;
  }

  /** @inheritDoc */
  _activateListeners() {
    super._activateListeners();
    this._primaryInput.addEventListener("change", event => {
      event.stopPropagation();
      this._primaryInput.value = this._getValue() ?? "";
      this.dispatchEvent(new Event("change", { bubbles: true, cancelable: true }));
    });
  }

  /** @inheritDoc */
  _buildElements() {
    const elements = super._buildElements();
    this._applyInputAttributes(this._primaryInput);
    return elements;
  }

  /** @inheritDoc */
  _getValue() {
    return this._primaryInput?.value.trim() || null;
  }

  /** @inheritDoc */
  _refresh() {
    if (!this._primaryInput) { return; }
    const initial = this.getAttribute("value");
    if (initial != null) { this._primaryInput.value = initial; }
    this.removeAttribute("value");
  }

  /** @inheritDoc */
  _setValue(value) {
    if (this._primaryInput) { this._primaryInput.value = value ?? ""; }
  }
}
