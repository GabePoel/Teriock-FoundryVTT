import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

/** @returns {Record<string, string>} */
export default function holidayContext() {
  const context = {
    ...executableContext(),
    morph: _loc("TERIOCK.MORPH.FIELDS.morph.enabled.label"),
    "morph.primary": _loc("TERIOCK.ROLL_CONTEXT.MORPH.primary"),
    "type.holiday": _loc("TYPES.ActiveEffect.holiday"),
    ...metaphysicsContext(),
  };
  Hooks.callAll("teriock.buildHolidayRollContext", context);
  return context;
}
