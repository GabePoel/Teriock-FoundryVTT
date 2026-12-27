import affiliationContext from "./affiliation-context.mjs";
import executableContext from "./executable-context.mjs";
import stattedContext from "./statted-context.mjs";

/** @returns {Record<string, string>} */
export default function rankContext() {
  const context = {
    ...executableContext(),
    "type.rank": _loc("TYPES.Item.rank"),

    "av.max": _loc("TERIOCK.ITEM.FIELDS.maxAv.label"),
    number: _loc("TERIOCK.RANK.FIELDS.number.label"),

    ...stattedContext(),
    ...affiliationContext(),
  };
  for (const type of ["archetype", "class", "specialization"]) {
    Object.entries(game.teriock.identifiers.getNames(type, { permission: "LIMITED" })).forEach(([k, name]) => {
      context[`${type}.${k}`] = _loc(`TERIOCK.ROLL_CONTEXT.RANK.${type}`, { name });
    });
  }
  Hooks.callAll("teriock.buildRankRollContext", context);
  return context;
}
