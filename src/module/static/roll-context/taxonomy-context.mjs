const taxonomyContext = {};
export default taxonomyContext;

Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.species.families).forEach(([k, v]) => {
    taxonomyContext[`family.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Actor.family", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.species.traits).forEach(([k, v]) => {
    taxonomyContext[`trait.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Actor.trait", { name: v.label });
  });
  taxonomyContext.undead = _loc("TERIOCK.SYSTEMS.Taxonomy.FIELDS.undeadLevel.label");
  Hooks.call("teriock.taxonomyContextInit");
});
