import { categorySuggestions } from "../../data/fields/tools/suggestions.mjs";
const metaphysicsContext = {};
export default metaphysicsContext;

Hooks.once("teriock.identifiersInit", () => {
  Object.entries(categorySuggestions("element")).forEach(([k, name]) => {
    metaphysicsContext[`element.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.element", { name });
  });
  Object.entries(categorySuggestions("domain")).forEach(([k, name]) => {
    metaphysicsContext[`domain.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.domain", { name });
  });
  Object.entries(categorySuggestions("effect")).forEach(([k, name]) => {
    metaphysicsContext[`effect.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.effectType", { name });
  });
  Object.entries(categorySuggestions("source")).forEach(([k, name]) => {
    metaphysicsContext[`source.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.powerSource", { name });
  });
  metaphysicsContext.illusion = _loc("TERIOCK.METAPHYSICS.FIELDS.illusionLevel.label");
  metaphysicsContext.insanity = _loc("TERIOCK.METAPHYSICS.FIELDS.insanityLevel.label");
  metaphysicsContext.transformation = _loc("TERIOCK.METAPHYSICS.FIELDS.transformationLevel.label");
  metaphysicsContext.vision = _loc("TERIOCK.METAPHYSICS.FIELDS.visionLevel.label");
  Hooks.call("teriock.metaphysicsContextInit");
});
