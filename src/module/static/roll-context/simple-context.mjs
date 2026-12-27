import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";
import stattedContext from "./statted-context.mjs";

/** @returns {Record<string, string>} */
export default function simpleContext() {
  const context = { ...executableContext(), ...stattedContext(), ...metaphysicsContext() };
  Hooks.callAll("teriock.buildSimpleRollContext", context);
  return context;
}
