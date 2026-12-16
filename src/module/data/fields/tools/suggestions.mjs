import { objectMap } from "../../../utils/_module.mjs";

/** @type {Record<string, Record<Slug, string>>} */
const CONFIG_SUGGESTIONS = {};

/**
 * Suggested identifiers and names for a category.
 * @param {string} category
 * @returns {Record<Slug, string>}
 * @category Identifiers
 */
export function categorySuggestions(category) {
  const { homebrew, suggestions: path } = TERIOCK.CONFIG.category[category] ?? {};
  if (!path || path === "none") { return {}; }
  if (path === "registry") { return game.teriock.identifiers.getNames(category, { permission: "LIMITED" }); }
  CONFIG_SUGGESTIONS[path] ??= objectMap(foundry.utils.getProperty(TERIOCK, path) || {}, e => e.label ?? e);
  if (!homebrew) { return CONFIG_SUGGESTIONS[path]; }
  return { ...game.teriock.identifiers.getNames(category, { permission: "LIMITED" }), ...CONFIG_SUGGESTIONS[path] };
}
