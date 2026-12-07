const affiliationContext = {};
export default affiliationContext;

Hooks.once("teriock.identifiersInit", () => {
  Object.entries(game.teriock.identifiers.getNames("faction", { permission: "LIMITED" })).forEach(([k, name]) => {
    affiliationContext[`faction.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Common.faction", { name });
  });
  Hooks.call("teriock.affiliationContextInit");
});
