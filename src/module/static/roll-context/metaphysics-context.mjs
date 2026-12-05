const metaphysicsContext = {};
export default metaphysicsContext;

Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.metaphysics.elements).forEach(([k, v]) => {
    metaphysicsContext[`element.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Ability.element", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.metaphysics.domains).forEach(([k, v]) => {
    metaphysicsContext[`domain.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Ability.domain", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.metaphysics.effectTypes).forEach(([k, v]) => {
    metaphysicsContext[`effect.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Ability.effectType", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.metaphysics.powerSources).forEach(([k, v]) => {
    metaphysicsContext[`source.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Ability.powerSource", { name: v.label });
  });
  metaphysicsContext.illusion = _loc("TERIOCK.SYSTEMS.Metaphysics.FIELDS.illusionLevel.label");
  metaphysicsContext.insanity = _loc("TERIOCK.SYSTEMS.Metaphysics.FIELDS.insanityLevel.label");
  metaphysicsContext.transformation = _loc("TERIOCK.SYSTEMS.Metaphysics.FIELDS.transformationLevel.label");
  Hooks.call("teriock.metaphysicsContextInit");
});
