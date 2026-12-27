import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

/** @returns {Record<string, string>} */
export default function imbuementContext() {
  const context = {
    ...executableContext(),
    "type.imbuement": _loc("TYPES.ActiveEffect.imbuement"),
    ...metaphysicsContext(),
  };
  Hooks.callAll("teriock.buildImbuementRollContext", context);
  return context;
}
