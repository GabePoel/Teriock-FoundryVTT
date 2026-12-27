import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

/** @returns {Record<string, string>} */
export default function hackContext() {
  const context = {
    ...executableContext(),
    "hack.part": _loc("TERIOCK.HACK.FIELDS.part.label"),
    "type.hack": _loc("TYPES.ActiveEffect.hack"),
    ...metaphysicsContext(),
  };
  Hooks.callAll("teriock.buildHackRollContext", context);
  return context;
}
