import { categorySuggestions } from "../../data/fields/tools/suggestions.mjs";

/** @returns {Record<string, string>} */
export default function metaphysicsContext() {
  const context = {};
  Object.entries(categorySuggestions("element")).forEach(([k, name]) => {
    context[`element.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.element", { name });
  });
  Object.entries(categorySuggestions("domain")).forEach(([k, name]) => {
    context[`domain.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.domain", { name });
  });
  Object.entries(categorySuggestions("effect")).forEach(([k, name]) => {
    context[`effect.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.effectType", { name });
  });
  Object.entries(categorySuggestions("source")).forEach(([k, name]) => {
    context[`source.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.powerSource", { name });
  });
  context.illusion = _loc("TERIOCK.METAPHYSICS.FIELDS.illusionLevel.label");
  context.insanity = _loc("TERIOCK.METAPHYSICS.FIELDS.insanityLevel.label");
  context.transformation = _loc("TERIOCK.METAPHYSICS.FIELDS.transformationLevel.label");
  context.vision = _loc("TERIOCK.METAPHYSICS.FIELDS.visionLevel.label");
  Hooks.callAll("teriock.buildMetaphysicsRollContext", context);
  return context;
}
