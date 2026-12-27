import { categorySuggestions } from "../../data/fields/tools/suggestions.mjs";

/** @returns {Record<string, string>} */
export default function taxonomyContext() {
  const context = {};
  Object.entries(categorySuggestions("family")).forEach(([k, name]) => {
    context[`family.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ACTOR.family", { name });
  });
  Object.entries(categorySuggestions("trait")).forEach(([k, name]) => {
    context[`trait.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ACTOR.trait", { name });
  });
  context.undead = _loc("TERIOCK.TAXONOMY.FIELDS.undeadLevel.label");
  Hooks.callAll("teriock.buildTaxonomyRollContext", context);
  return context;
}
