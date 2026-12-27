import affiliationContext from "./affiliation-context.mjs";
import simpleContext from "./simple-context.mjs";

/** @returns {Record<string, string>} */
export default function powerContext() {
  const context = {
    "av.max": _loc("TERIOCK.ITEM.FIELDS.maxAv.label"),
    "type.power": _loc("TYPES.Item.power"),
    ...affiliationContext(),
    ...simpleContext(),
  };
  Hooks.callAll("teriock.buildPowerRollContext", context);
  return context;
}
