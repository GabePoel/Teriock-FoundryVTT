import executableContext from "./executable-context.mjs";

/** @returns {Record<string, string>} */
export default function coverContext() {
  const context = { ...executableContext(), "type.cover": _loc("TYPES.ActiveEffect.cover") };
  Hooks.callAll("teriock.buildCoverRollContext", context);
  return context;
}
