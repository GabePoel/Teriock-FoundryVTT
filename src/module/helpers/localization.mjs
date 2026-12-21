/**
 * @import { FormSelectOption } from "@client/applications/forms/fields.mjs";
 */

// Pre-localization code is blatantly stolen from D&D 5E and then brutally modified.

/**
 * Safely localize a string.
 * @param {string} s
 * @param {object} [data]
 * @returns {string}
 */
export function _sloc(s, data) {
  if (typeof globalThis?._loc === "function") { return _loc(s, data); }
  return s;
}

/**
 * Localize an object.
 * @param {Record<string, string>} choices
 * @param {object} [options]
 * @param {boolean} [options.none] - Prepend a blank "None" choice.
 * @param {boolean} [options.sort] - Sort the choices alphabetically.
 * @returns {Record<string, string>}
 */
export function localizeChoices(choices, options = {}) {
  const { none = false, sort = true } = options;
  let out = Object.fromEntries(Object.entries(choices).map(([k, v]) => [k, _sloc(v)]));
  if (sort) { out = sortObjectEntries(out); }
  return none ? choicesWithNone(out) : out;
}

/**
 * Prepend a blank choice labeled "None" to field choices.
 * @template {string|FormSelectOption} T
 * @param {Record<string, T>} choices
 * @param {object} [options]
 * @param {string} [options.noneChoice]
 * @returns {Record<string, T|string|{label: string}>}
 */
export function choicesWithNone(choices = {}, { noneChoice = "TERIOCK.COMMON.None" } = {}) {
  const sample = Object.values(choices)[0];
  const none = sample && typeof sample === "object" && "label" in sample
    ? { label: _sloc(noneChoice) }
    : _sloc(noneChoice);
  return { "": none, ...choices };
}

/**
 * Sort the provided object by its values or by an inner sortKey.
 * @param {object} obj - The object to sort.
 * @param {string|Function} [sortKey] - An inner key upon which to sort or sorting function.
 * @returns {object} - A copy of the original object that has been sorted.
 */
export function sortObjectEntries(obj, sortKey) {
  let sorted = Object.entries(obj);
  // Locale may not be available yet when this runs during pre-localization.
  const sort = (lhs, rhs) =>
    foundry.utils.getType(lhs) === "string" ? lhs.localeCompare(rhs, game?.i18n?.lang) : lhs - rhs;
  if (foundry.utils.getType(sortKey) === "function") { sorted = sorted.sort((lhs, rhs) => sortKey(lhs[1], rhs[1])); }
  else if (sortKey) { sorted = sorted.sort((lhs, rhs) => sort(lhs[1][sortKey], rhs[1][sortKey])); }
  else { sorted = sorted.sort((lhs, rhs) => sort(lhs[1], rhs[1])); }
  return Object.fromEntries(sorted);
}

/**
 * Storage for pre-localization config registration.
 * @type {object}
 */
const _preLocalizationConfigRegistrations = {};

/**
 * Storage for pre-localization data model registration.
 * @type {(typeof BaseDataModel)[]}
 */
const _preLocalizationDataModelRegistrations = [];

/**
 * Mark the provided key to be localized.
 * @param {string} keyPath - Key path within `TERIOCK` to localize.
 * @param {object} [options={}]
 * @param {string} [options.key] - If each entry in the config enum is an object, localize and sort using this property.
 * @param {string[]} [options.keys=[]]- Array of localization keys. The first key listed will be used for sorting if
 * multiple is provided.
 * @param {boolean} [options.sort=false] - Sort this config enum, using the key if set.
 * @param {string} [options.first] - Entry to keep first when sorting.
 * @param {string} [options.last] - Entry to keep last when sorting.
 */
export function preLocalizeObject(keyPath, { first, key, keys = [], last, sort = false } = {}) {
  if (key) { keys.unshift(key); }
  _preLocalizationConfigRegistrations[keyPath] = { first, keys, last, sort };
}

/**
 * Mark the provided data model to be localized.
 * @param {typeof BaseDataModel} model
 */
export function preLocalizeDataModel(model) {
  _preLocalizationDataModelRegistrations.push(model);
}

/**
 * Execute previously defined pre-localization tasks on the provided config object.
 * @param {object} config - The `TERIOCK` object to localize and sort. *Will be mutated.*
 */
export function performPreLocalization(config) {
  for (const [keyPath, settings] of Object.entries(_preLocalizationConfigRegistrations)) {
    const target = foundry.utils.getProperty(config, keyPath);
    if (!target) { continue; }
    localizeObject(target, settings);
    if (settings.sort) {
      const { first, last } = settings;
      let sorted = sortObjectEntries(target, settings.keys[0]);
      if (first && first in sorted) { sorted = { [first]: sorted[first], ...sorted }; }
      if (last && last in sorted) {
        const { [last]: value, ...rest } = sorted;
        sorted = { ...rest, [last]: value };
      }
      foundry.utils.setProperty(config, keyPath, sorted);
    }
  }
  Object.values(CONFIG.statusEffects).forEach(e => {
    e.name = _loc(e.name);
  });
  for (const model of _preLocalizationDataModelRegistrations) {
    foundry.helpers.Localization.localizeDataModel(model);
  }
}

/**
 * Localize the values of a configuration object by translating them in-place.
 * @param {object} obj - The configuration object to localize.
 * @param {object} [options]
 * @param {string[]} [options.keys] - List of inner keys that should be localized if this is an object.
 */
function localizeObject(obj, { keys } = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const type = typeof v;
    if (type === "string") {
      obj[k] = _loc(v);
      continue;
    }
    if (type !== "object") {
      console.error(
        new Error(`Pre-localized configuration values must be a string or object, ${type} found for "${k}" instead.`),
      );
      continue;
    }
    if (!keys?.length) {
      console.error(new Error("Localization keys must be provided for pre-localizing when target is an object."));
      continue;
    }
    for (const key of keys) {
      const value = foundry.utils.getProperty(v, key);
      if (typeof value !== "string") { continue; }
      const data = foundry.utils.getProperty(v, `${key}Data`);
      foundry.utils.setProperty(
        v,
        key,
        _loc(value, data && Object.fromEntries(Object.entries(data).map(([dk, dv]) => [dk, _loc(dv)]))),
      );
    }
  }
}

/**
 * Format strings in a list.
 * @param {Iterable<string>} strings
 * @param {Intl.ListFormatOptions} options
 * @param {boolean} [options.sort]
 * @returns {string}
 */
export function listFormat(strings, options) {
  options = { sort: true, style: "long", type: "conjunction", ...options };
  const arr = Array.from(strings);
  if (options.sort) { arr.sort((a, b) => a.localeCompare(b, game.i18n.lang)); }
  return game.i18n.getListFormatter(options).format(arr);
}

/**
 * Format primary and secondary strings.
 * @param {string} primary
 * @param {string} secondary
 * @param {object} [options]
 * @param {boolean} [options.reverse]
 * @param {(string) => boolean} [options.secondFilter]
 * @returns {string}
 */
export function secondaryFormat(primary, secondary, options = {}) {
  const secondFilter = options.secondFilter ?? (() => true);
  if (secondary === primary || !secondFilter(secondary)) { return primary; }
  const first = options.reverse ? secondary : primary;
  const second = options.reverse ? primary : secondary;
  return _loc("TERIOCK.FORMAT.secondary", { first, second });
}
