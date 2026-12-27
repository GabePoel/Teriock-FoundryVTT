import simpleContext from "./simple-context.mjs";

/** @returns {Record<string, string>} */
export default function curseContext() {
  const context = { "type.curse": _loc("TYPES.Item.curse"), ...simpleContext() };
  Hooks.callAll("teriock.buildCurseRollContext", context);
  return context;
}
