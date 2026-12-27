import contractContext from "./contract-context.mjs";

/** @returns {Record<string, string>} */
export default function familiarContext() {
  const context = { "type.familiar": _loc("TYPES.Item.familiar"), ...contractContext() };
  Hooks.callAll("teriock.buildFamiliarRollContext", context);
  return context;
}
