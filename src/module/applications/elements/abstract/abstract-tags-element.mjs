import { createElement } from "../../../utils/_module.mjs";

const { AbstractFormInputElement, HTMLStringTagsElement } = foundry.applications.elements;
const { Autocomplete, TextEditor } = foundry.applications.ux;

/**
 * @import { AutocompleteEntry } from "@client/applications/ux/_types.mjs";
 * @import { FormSelectOption } from "@client/applications/forms/fields.mjs";
 */

/**
 * @typedef AutocompleteSuggestionsInputConfig
 * @property {FormSelectOption[]} [options] - Suggestions to offer in an autocomplete menu.
 */

/**
 * Abstract form element which displays tags above a text input. The text input offers an Autocomplete menu of
 * suggestions declared as `<option>` children. The big idea is this allows for "choices"-like set of options without
 * strictly requiring them.
 */
export default class AbstractTagsElement extends AbstractFormInputElement {
  /**
   * Standardize text for matching.
   * @param {string} text
   * @returns {string}
   */
  static #normalize(text) {
    return text.trim().stripDiacritics().toLocaleLowerCase(game.i18n.lang);
  }

  /** @see {HTMLStringTagsElement.icons} */
  static icons = { remove: "fa-solid fa-xmark" };

  /** @see {HTMLStringTagsElement.labels} */
  static labels = { remove: "ELEMENTS.TAGS.Remove" };

  /**
   * Append suggestion `<option>` children to an element.
   * @param {HTMLElement} element
   * @param {FormSelectOption[]} [options]
   */
  static _appendSuggestions(element, options = []) {
    for (const { label, value } of options) {
      element.append(createElement("option", { textContent: label, value }));
    }
  }

  /**
   * Create an HTML element fragment for a single tag.
   * @param {string} key
   * @param {string} label
   * @param {boolean} [editable=true]
   * @returns {HTMLDivElement}
   */
  static renderTag(key, label, editable = true) {
    const truncated = TextEditor.truncateText(label, { maxLength: 32 });
    const tag = HTMLStringTagsElement.renderTag.call(this, key, truncated, editable);
    tag.querySelector("span").dataset.tooltipText = key;
    return tag;
  }

  /**
   * The Autocomplete menu.
   * @type {Autocomplete|null}
   */
  #autocomplete = null;

  /**
   * The current suggestions.
   * @type {(AutocompleteEntry & { hint?: string, search: string })[]}
   */
  #suggestions = [];

  /**
   * Dismiss Autocomplete menu when clicking outside this element or menu.
   * @param {PointerEvent} event
   */
  #onClickAway(event) {
    if (this.contains(event.target) || this.#autocomplete.element?.contains(event.target)) { return; }
    this._dismissSuggestions();
  }

  /**
   * Keep focus on input while clicking inside Autocomplete menu.
   * @param {MouseEvent} event
   */
  #onMouseDownAway(event) {
    if (this.#autocomplete.element?.contains(event.target)) { event.preventDefault(); }
  }

  /**
   * Offer suggestions whose labels contain the current input text.
   */
  #refreshSuggestions() {
    if (!this.editable) { return this._dismissSuggestions(); }
    const query = AbstractTagsElement.#normalize(this._primaryInput.value);
    const entries = this.#suggestions.filter(s =>
      s.search.includes(query) && this._isSuggestionAvailable(s.identifier)
    );
    if (entries.length) {
      const { width } = this._primaryInput.parentElement.getBoundingClientRect();
      this.#autocomplete.activate(this._primaryInput, entries, { position: { width } });
    } else { this._dismissSuggestions(); }
  }

  /**
   * The list of tags.
   * @type {HTMLDivElement|null}
   */
  _tags = null;

  /** @inheritDoc */
  _activateListeners() {
    this._primaryInput.addEventListener("input", () => {
      const input = this._primaryInput;
      const value = this._formatInput(input.value);
      if (value === input.value) { return; }
      const caret = this._formatInput(input.value.slice(0, input.selectionStart)).length;
      input.value = value;
      input.setSelectionRange(caret, caret);
    });
    if (!this.#suggestions.length) { return; }
    this.#autocomplete = new Autocomplete.implementation({ onSelect: this._onSelectSuggestion.bind(this) });
    const refresh = this.#refreshSuggestions.bind(this);
    this._primaryInput.addEventListener("click", refresh);
    // Foundry's normal `HTMLAutocompleteTagsElement` has this, but it's so annoying and not how selects work.
    // this._primaryInput.addEventListener("focus", refresh);
    this._primaryInput.addEventListener("input", refresh);
    const body = this.ownerDocument.body;
    body.addEventListener("click", this.#onClickAway.bind(this), { signal: this.abortSignal });
    body.addEventListener("mousedown", this.#onMouseDownAway.bind(this), { signal: this.abortSignal });
  }

  /** @inheritDoc */
  _buildElements() {
    this._tags = createElement("div", { className: "tags input-element-tags" });
    this._primaryInput = createElement("input", { placeholder: this.getAttribute("placeholder") ?? "", type: "text" });
    const group = createElement("div", { className: "input-group" });
    group.append(this._primaryInput);
    return [this._tags, group];
  }

  /** @inheritDoc */
  _disconnect() {
    this._dismissSuggestions();
  }

  /**
   * Dismiss Autocomplete menu if this element is the one using it.
   */
  _dismissSuggestions() {
    if (this.#autocomplete && ui.autocomplete === this.#autocomplete) { this.#autocomplete.dismiss(); }
  }

  /**
   * Format the primary input's text as it's typed.
   * @param {string} value
   * @returns {string}
   */
  _formatInput(value) {
    return value;
  }

  /**
   * The label of the suggestion matching a value.
   * @param {string|null} value
   * @returns {string|undefined}
   */
  _getSuggestionLabel(value) {
    return this.#suggestions.find(s => s.identifier === value)?.label;
  }

  /**
   * Whether a suggestion can be offered.
   * @param {string} _value
   * @returns {boolean}
   */
  _isSuggestionAvailable(_value) {
    return true;
  }

  /**
   * Handle selection of a suggestion.
   * @param {string} value
   */
  _onSelectSuggestion(value) {
    this.value = value;
  }

  /** @inheritDoc */
  _toggleDisabled(disabled) {
    for (const element of this.querySelectorAll("input, button")) { element.disabled = disabled; }
    if (disabled) { this._dismissSuggestions(); }
  }

  /** @inheritDoc */
  connectedCallback() {
    // Read suggestions before base class replaces children.
    this.#suggestions = [...this.querySelectorAll("option")].map(o => ({
      hint: o.value === o.textContent ? undefined : o.value,
      identifier: o.value,
      label: o.textContent,
      search: AbstractTagsElement.#normalize(`${o.textContent} ${o.value}`),
    }));
    super.connectedCallback();
  }
}
