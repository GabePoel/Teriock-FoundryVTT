import { HTMLSuggestionInputElement, HTMLSuggestionTagsElement } from "../../../applications/elements/_module.mjs";

const { StringField } = foundry.data.fields;

/**
 * @import { FormInputConfig, StringFieldInputConfig, StringFieldOptions } from "@common/data/_types.mjs";
 * @import { AbstractSuggestionElement } from "../../../applications/elements/_module.mjs";
 */

/**
 * A {@link StringField} whose input offers suggestions without requiring them.
 */
export default class SuggestionField extends StringField {
  /**
   * Element for a single value whose suggestions have no labels.
   * @type {typeof AbstractSuggestionElement}
   */
  static inputElementClass = HTMLSuggestionInputElement;

  /**
   * Element for multiple values or suggestions with labels.
   * @type {typeof AbstractSuggestionElement}
   */
  static tagsElementClass = HTMLSuggestionTagsElement;

  /** @inheritDoc */
  static get _defaults() {
    return foundry.utils.mergeObject(super._defaults, {
      suggestions: undefined,
      types: undefined,
      validateChoices: true,
    });
  }

  /**
   * Prepare form input configuration to offer suggestions.
   * @param {FormInputConfig & Teriock.Fields.SuggestionsInputConfig} config
   */
  static _prepareSuggestionConfig(config) {
    const { suggestions, typed, types = [] } = config;
    delete config.suggestions;
    delete config.typed;
    if (config.options) { return; }
    let choices = typeof suggestions === "function" ? suggestions() : suggestions;
    if (!choices) {
      choices = {};
      for (const type of types) {
        Object.assign(choices, game.teriock.identifiers.getNames(type, { permission: "LIMITED", typed }));
      }
    } else if (Array.isArray(choices) && !config.valueAttr) { choices = Object.fromEntries(choices.map(c => [c, c])); }
    config.choices = choices;
    StringField._prepareChoiceConfig(config);
    config.options?.sort((a, b) => a.label.localeCompare(b.label, game.i18n.lang));
  }

  /** @inheritDoc */
  _isValidChoice(value) {
    if (!this.validateChoices) { return true; }
    return super._isValidChoice(value);
  }

  /**
   * @inheritDoc
   * @param {FormInputConfig & StringFieldInputConfig & StringFieldOptions & Teriock.Fields.SuggestionsInputConfig} config
   */
  _toInput(config) {
    config.types ??= this.types;
    const { single, typed, types, value } = config;
    const info = typed ? value : `${types?.[0]}:${value}`;
    if (single !== false && game.teriock.identifiers.get(info)) { config.dataset = { ...config.dataset, info }; }
    if (config.choices ?? this.choices) { return super._toInput(config); }
    config.single ??= true;
    config.suggestions ??= this.suggestions;
    SuggestionField._prepareSuggestionConfig(config);
    const { inputElementClass, tagsElementClass } = this.constructor;
    const labeled = config.options?.some(o => o.label !== o.value);
    return (config.single && !labeled ? inputElementClass : tagsElementClass).create(config);
  }
}
