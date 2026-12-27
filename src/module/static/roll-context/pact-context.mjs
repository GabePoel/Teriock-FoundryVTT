import affiliationContext from "./affiliation-context.mjs";
import contractContext from "./contract-context.mjs";

/** @returns {Record<string, string>} */
export default function pactContext() {
  const context = { "type.pact": _loc("TYPES.Item.pact"), ...affiliationContext(), ...contractContext() };
  Hooks.callAll("teriock.buildPactRollContext", context);
  return context;
}
