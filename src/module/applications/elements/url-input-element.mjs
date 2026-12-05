import { createElement, makeIconClass } from "../../utils/_module.mjs";
import HTMLSuggestionInputElement from "./suggestion-input-element.mjs";

/**
 * @import { FormInputConfig } from "@common/data/_types.mjs";
 * @import { AutocompleteSuggestionsInputConfig } from "./abstract/abstract-suggestion-element.mjs";
 */

/**
 * @typedef URLInputConfig
 * @property {string|null} [base] URL whose pages the values are titles of.
 */

/**
 * A text input for URLs with a button that opens them.
 */
export default class HTMLURLInputElement extends HTMLSuggestionInputElement {
  /** @inheritDoc */
  static tagName = "url-input";

  /**
   * Create an HTMLURLInputElement using provided configuration data.
   * @param {FormInputConfig<string> & URLInputConfig & AutocompleteSuggestionsInputConfig} config
   * @returns {HTMLURLInputElement}
   */
  static create(config) {
    const el = super.create(config);
    if (config.base) { el.setAttribute("base", config.base); }
    return el;
  }

  /**
   * The open button element.
   * @type {HTMLButtonElement|null}
   */
  #openButton = null;

  /**
   * Open the current value in a new window.
   */
  #onOpen() {
    const value = this._getValue();
    if (!value) { return; }
    window.open(this.base ? `${this.base}/${encodeURIComponent(value)}` : value, "_blank");
  }

  /**
   * URL whose pages the values are titles of.
   * @returns {string|null}
   */
  get base() {
    return this.getAttribute("base");
  }

  /** @inheritDoc */
  _activateListeners() {
    super._activateListeners();
    this.#openButton.addEventListener("click", this.#onOpen.bind(this));
  }

  /** @inheritDoc */
  _buildElements() {
    const [group] = super._buildElements();
    if (!this.base) { this._primaryInput.type = "url"; }
    this.#openButton = createElement("button", {
      ariaLabel: _loc("TERIOCK.ELEMENTS.URL_INPUT.open"),
      className: `icon ${makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.openWindow, "button")}`,
      dataset: { tooltip: "TERIOCK.ELEMENTS.URL_INPUT.open" },
      type: "button",
    });
    group.append(this.#openButton);
    return [group];
  }
}
