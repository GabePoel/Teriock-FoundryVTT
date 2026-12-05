import { createElement, makeIconClass, toSlug } from "../../utils/_module.mjs";
import HTMLSuggestionInputElement from "./suggestion-input-element.mjs";

/**
 * @import { FormInputConfig } from "@common/data/_types.mjs";
 * @import { AutocompleteSuggestionsInputConfig } from "./abstract/abstract-suggestion-element.mjs";
 */

/**
 * @typedef SlugInputConfig
 * @property {string|null} [generate] Slug applied when the generate button is clicked.
 */

/**
 * A text input for slugs with an optional generate button.
 * @category Identifiers
 */
export default class HTMLSlugInputElement extends HTMLSuggestionInputElement {
  /** @inheritDoc */
  static tagName = "slug-input";

  /**
   * Create an HTMLSlugInputElement using provided configuration data.
   * @param {FormInputConfig<string> & SlugInputConfig & AutocompleteSuggestionsInputConfig} config
   * @returns {HTMLSlugInputElement}
   */
  static create(config) {
    const el = super.create(config);
    if (config.generate) { el.setAttribute("generate", config.generate); }
    return el;
  }

  /**
   * The generate button element.
   * @type {HTMLButtonElement|null}
   */
  #generateButton = null;

  /**
   * Apply the generated slug.
   */
  #onGenerate() {
    if (!this.generate || !this.editable) { return; }
    this._primaryInput.value = this.generate;
    this.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
    this.dispatchEvent(new Event("change", { bubbles: true, cancelable: true }));
  }

  /**
   * The slug applied when the generate button is clicked.
   * @returns {Slug|null}
   */
  get generate() {
    return this.getAttribute("generate");
  }

  /** @inheritDoc */
  _activateListeners() {
    super._activateListeners();
    this.#generateButton?.addEventListener("click", this.#onGenerate.bind(this));
  }

  /** @inheritDoc */
  _buildElements() {
    const [group] = super._buildElements();
    if (this.generate) {
      this.#generateButton = createElement("button", {
        ariaLabel: _loc("TERIOCK.ELEMENTS.SLUG_INPUT.generate"),
        className: `icon ${makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.generate, "button")}`,
        dataset: { tooltip: "TERIOCK.ELEMENTS.SLUG_INPUT.generate" },
        type: "button",
      });
      group.append(this.#generateButton);
    }
    return [group];
  }

  /** @inheritDoc */
  _formatInput(value) {
    return toSlug(value, { partial: true });
  }

  /** @inheritDoc */
  _getValue() {
    return toSlug(this._primaryInput?.value ?? "") || null;
  }
}
