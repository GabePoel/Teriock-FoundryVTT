/** @returns {Record<string, string>} */
export default function affiliationContext() {
  const context = {};
  Object.entries(game.teriock.identifiers.getNames("faction", { permission: "LIMITED" })).forEach(([k, name]) => {
    context[`faction.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.COMMON.faction", { name });
  });
  Hooks.callAll("teriock.buildAffiliationRollContext", context);
  return context;
}
