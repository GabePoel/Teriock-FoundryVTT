import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

/** @returns {Record<string, string>} */
export default function insanityContext() {
  const context = {
    ...executableContext(),
    "type.insanity": _loc("TYPES.ActiveEffect.insanity"),
    ...metaphysicsContext(),
  };
  Hooks.callAll("teriock.buildInsanityRollContext", context);
  return context;
}
