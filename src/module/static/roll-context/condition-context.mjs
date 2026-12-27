import executableContext from "./executable-context.mjs";

/** @returns {Record<string, string>} */
export default function conditionContext() {
  const context = {
    ...executableContext(),
    morph: _loc("TERIOCK.MORPH.FIELDS.morph.enabled.label"),
    "morph.primary": _loc("TERIOCK.ROLL_CONTEXT.MORPH.primary"),
    "type.condition": _loc("TYPES.ActiveEffect.condition"),
  };
  Hooks.callAll("teriock.buildConditionRollContext", context);
  return context;
}
