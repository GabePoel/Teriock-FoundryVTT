import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

/** @returns {Record<string, string>} */
export default function consequenceContext() {
  const context = {
    ...executableContext(),
    morph: _loc("TERIOCK.MORPH.FIELDS.morph.enabled.label"),
    "morph.primary": _loc("TERIOCK.ROLL_CONTEXT.MORPH.primary"),
    "type.consequence": _loc("TYPES.ActiveEffect.consequence"),
    ...metaphysicsContext(),
  };
  Hooks.callAll("teriock.buildConsequenceRollContext", context);
  return context;
}
