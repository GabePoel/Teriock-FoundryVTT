import simpleContext from "./simple-context.mjs";

/** @returns {Record<string, string>} */
export default function scarContext() {
  const context = { "type.scar": _loc("TYPES.Item.scar"), ...simpleContext() };
  Hooks.callAll("teriock.buildScarRollContext", context);
  return context;
}
