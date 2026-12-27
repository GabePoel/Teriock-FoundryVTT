import { createElement } from "../../utils/_module.mjs";
import { AbstractSuggestionElement } from "./abstract/_module.mjs";

const { HTMLStringTagsElement } = foundry.applications.elements;
const { setInputAttributes } = foundry.applications.fields;
const { TextEditor } = foundry.applications.ux;

/**
 * @import { FormInputConfig } from "@common/data/_types.mjs";
 * @import { HTMLDocumentTagsElement } from "@client/applications/elements/_module.mjs";
 * @import { AutocompleteSuggestionsInputConfig } from "./abstract/abstract-suggestion-element.mjs";
 */

/**
 * @typedef TagSetInputConfig
 * @property {boolean} [single] - Only allow a single tag. Submitted form value will be a string.
 */

/**
 * A form element whose value is a set of removable tags like `HTMLStringTagsElement` or `HTMLDocumentTagsElement`.
 * Based on {@link HTMLDocumentTagsElement}.
 */
export default class HTMLSuggestionTagsElement extends AbstractSuggestionElement {
  /** @see {HTMLStringTagsElement.icons} */
  static icons = { add: "fa-solid fa-plus", remove: "fa-solid fa-xmark" };

  /** @see {HTMLStringTagsElement.labels} */
  static labels = { add: "ELEMENTS.TAGS.Add", remove: "ELEMENTS.TAGS.Remove" };

  /** @inheritDoc */
  static tagName = "suggestion-tags";

  /**
   * Create an element using provided configuration data.
   * @param {FormInputConfig & TagSetInputConfig & AutocompleteSuggestionsInputConfig} config
   * @returns {HTMLSuggestionTagsElement}
   */
  static create(config) {
    const el = document.createElement(this.tagName);
    const values = config.value instanceof Set ? Array.from(config.value) : [config.value ?? []].flat();
    el.setAttribute("value", JSON.stringify(values));
    el.single = config.single;
    setInputAttributes(el, config);
    this._appendSuggestions(el, config.options);
    return el;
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
   * The button element in the input group.
   * @type {HTMLButtonElement}
   */
  #button;

  /**
   * Add a tag and throw an error if it isn't valid.
   * @param {string} key
   * @throws {Error}
   */
  #add(key) {
    const [resolved, label] = this._resolveTag(key);
    if (this.single) { this._value = {}; }
    this._value[resolved] = label;
  }

  /**
   * Remove a single tag by clicking on it removal "x" button.
   * @param {PointerEvent} event
   */
  #onClickTag(event) {
    if (!event.target.classList.contains("remove") || !this.editable) { return; }
    event.preventDefault();
    delete this._value[event.target.closest(".tag").dataset.key];
    this.dispatchEvent(new Event("change", { bubbles: true, cancelable: true }));
    this._refresh();
  }

  /**
   * Allow drops even when the containing application isn't itself a valid drop target.
   * @param {DragEvent} event
   */
  #onDragOver(event) {
    if (!this.editable) { return; }
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }

  /**
   * Handle data dropped onto the form element.
   * @param {DragEvent} event
   */
  #onDrop(event) {
    if (!this.editable) { return; }
    event.preventDefault();
    event.stopImmediatePropagation();
    this._onDropData(TextEditor.implementation.getDragEventData(event));
  }

  /**
   * Add a tag by pressing the ENTER key in the text input.
   * @param {KeyboardEvent} event
   */
  #onKeydown(event) {
    if (event.key !== "Enter") { return; }
    event.preventDefault();
    event.stopPropagation();
    this._tryAdd(this._primaryInput.value);
  }

  /**
   * The list of tags.
   * @type {HTMLDivElement|null}
   */
  _tags = null;

  /**
   * @inheritDoc
   * @type {Record<string, string>}
   */
  _value = {};

  /**
   * Restrict to only allow a single tag instead of an array of a bunch of tags.
   * @returns {boolean}
   */
  get single() {
    return this.hasAttribute("single");
  }

  /** @param {boolean} value */
  set single(value) {
    this.toggleAttribute("single", value === true);
  }

  /** @inheritDoc */
  _activateListeners() {
    super._activateListeners();
    this.#button.addEventListener("click", this._onClickButton.bind(this));
    this._tags.addEventListener("click", this.#onClickTag.bind(this));
    this._primaryInput.addEventListener("change", event => event.stopPropagation());
    this._primaryInput.addEventListener("keydown", this.#onKeydown.bind(this));
    this.addEventListener("dragover", this.#onDragOver.bind(this), { signal: this.abortSignal });
    this.addEventListener("drop", this.#onDrop.bind(this), { signal: this.abortSignal });
  }

  /** @inheritDoc */
  _buildElements() {
    const [group] = super._buildElements();
    this._tags = createElement("div", { className: "tags input-element-tags" });
    const { icons, labels } = this.constructor;
    this.#button = createElement("button", {
      ariaLabel: _loc(labels.add),
      className: `icon ${icons.add}`,
      dataset: { tooltip: labels.add },
      type: "button",
    });
    group.append(this.#button);
    return [this._tags, group];
  }

  /** @inheritDoc */
  _getValue() {
    const keys = Object.keys(this._value);
    if (this.single) { return keys[0] ?? null; }
    return keys;
  }

  /** @inheritDoc */
  _isSuggestionAvailable(value) {
    return !Object.hasOwn(this._value, value);
  }

  /**
   * Handle clicking the button in the input group.
   */
  _onClickButton() {
    this._tryAdd(this._primaryInput.value);
  }

  /**
   * Handle data dropped onto the form element.
   * @param {object} _data
   */
  _onDropData(_data) {}

  /** @inheritDoc */
  _onSelectSuggestion(value) {
    this._tryAdd(value);
  }

  /** @inheritDoc */
  _refresh() {
    if (!this._tags) { return; }
    if (this.hasAttribute("value")) {
      this._setValue(JSON.parse(this.getAttribute("value")));
      this.removeAttribute("value");
    }
    const tags = Object.entries(this._value).map(([k, v]) => this.constructor.renderTag(k, v, this.editable));
    this._tags.replaceChildren(...tags);
    this._primaryInput.placeholder = this.single && tags.length ? "" : (this.getAttribute("placeholder") ?? "");
  }

  /**
   * Resolve a tag's key and label. Throw an error if it isn't valid.
   * @param {string} key
   * @returns {[string, string]}
   * @throws {Error}
   */
  _resolveTag(key) {
    key = key.trim();
    if (!key) { throw new Error(_loc("TERIOCK.ELEMENTS.SUGGESTION_TAGS.ErrorBlank")); }
    return [key, this._getSuggestionLabel(key) ?? key];
  }

  /** @inheritDoc */
  _setValue(value) {
    this._value = {};
    for (const key of [value ?? []].flat()) {
      try {
        this.#add(key);
      } catch {
        this._value[key] = `${key} [INVALID]`;
      }
    }
  }

  /**
   * Add a tag from user input and notify the user if it isn't valid.
   * @param {string} key
   */
  _tryAdd(key) {
    if (!this.editable) { return; }
    try {
      this.#add(key);
      this._refresh();
    } catch (err) {
      ui.notifications.error(err.message);
    }
    this._primaryInput.value = "";
    this.dispatchEvent(new Event("change", { bubbles: true, cancelable: true }));
    this._primaryInput.focus();
  }
}
