import { categorySuggestions } from "../../data/fields/tools/suggestions.mjs";
const metaphysicsContext = {};
export default metaphysicsContext;

Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.metaphysics.elements).forEach(([k, v]) => {
    metaphysicsContext[`element.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Ability.element", { name: v.label });
  });
  Object.entries(categorySuggestions("domain")).forEach(([k, name]) => {
    metaphysicsContext[`domain.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Ability.domain", { name });
  });
  Object.entries(categorySuggestions("effect")).forEach(([k, name]) => {
    metaphysicsContext[`effect.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Ability.effectType", { name });
  });
  Object.entries(categorySuggestions("source")).forEach(([k, name]) => {
    metaphysicsContext[`source.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Ability.powerSource", { name });
  });
  metaphysicsContext.illusion = _loc("TERIOCK.SYSTEMS.Metaphysics.FIELDS.illusionLevel.label");
  metaphysicsContext.insanity = _loc("TERIOCK.SYSTEMS.Metaphysics.FIELDS.insanityLevel.label");
  metaphysicsContext.transformation = _loc("TERIOCK.SYSTEMS.Metaphysics.FIELDS.transformationLevel.label");
  metaphysicsContext.vision = _loc("TERIOCK.SYSTEMS.Metaphysics.FIELDS.visionLevel.label");
  Hooks.call("teriock.metaphysicsContextInit");
});
