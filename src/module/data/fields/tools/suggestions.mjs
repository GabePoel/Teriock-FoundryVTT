import { objectMap } from "../../../utils/_module.mjs";

/**
 * @import { FormSelectOption } from "@client/applications/forms/fields.mjs";
 */

/** @type {Record<string, Record<Slug, string>>} */
const CONFIG_SUGGESTIONS = {};

/**
 * Suggested identifiers and names for a category.
 * @param {string} category
 * @returns {Record<Slug, string>}
 * @category Identifiers
 */
export function categorySuggestions(category) {
  const path = TERIOCK.CONFIG.category[category]?.suggestions;
  if (!path || path === "none") { return {}; }
  if (path === "registry") { return game.teriock.identifiers.getNames(category, { permission: "LIMITED" }); }
  CONFIG_SUGGESTIONS[path] ??= objectMap(foundry.utils.getProperty(TERIOCK, path) || {}, e => e.label);
  return CONFIG_SUGGESTIONS[path];
}

/**
 * Resolve a field's `suggestions` option into Autocomplete options.
 * @param {Teriock.Fields.SuggestionsInputConfig} config
 * @returns {FormSelectOption[]|undefined}
 * @category Identifiers
 */
export function prepareSuggestions({ labelAttr, suggestions, typed = false, types = [], valueAttr }) {
  let choices = typeof suggestions === "function" ? suggestions() : suggestions;
  if (!choices) {
    choices = {};
    for (const type of types) {
      for (
        const [identifier, name] of Object.entries(game.teriock.identifiers.getNames(type, { permission: "LIMITED" }))
      ) {
        choices[typed ? `${type}:${identifier}` : identifier] = name;
      }
    }
  } else if (Array.isArray(choices) && !valueAttr) { choices = Object.fromEntries(choices.map(c => [c, c])); }
  const config = { choices, labelAttr, valueAttr };
  foundry.data.fields.StringField._prepareChoiceConfig(config);
  if (!config.options?.length) { return undefined; }
  return config.options.sort((a, b) => a.label.localeCompare(b.label, game.i18n.lang));
}
