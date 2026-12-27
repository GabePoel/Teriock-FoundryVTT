import consumableContext from "./consumable-context.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

/** @returns {Record<string, string>} */
export default function resourceContext() {
  const context = {
    ...consumableContext(),
    ...executableContext(),
    "type.resource": _loc("TYPES.ActiveEffect.resource"),

    revealed: _loc("TERIOCK.REVEALABLE.FIELDS.revealed.label"),
    ...metaphysicsContext(),
  };
  Hooks.callAll("teriock.buildResourceRollContext", context);
  return context;
}
