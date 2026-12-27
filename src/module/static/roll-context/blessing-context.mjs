import affiliationContext from "./affiliation-context.mjs";
import contractContext from "./contract-context.mjs";

/** @returns {Record<string, string>} */
export default function blessingContext() {
  const context = { "type.blessing": _loc("TYPES.Item.blessing"), ...affiliationContext(), ...contractContext() };
  Hooks.callAll("teriock.buildBlessingRollContext", context);
  return context;
}
