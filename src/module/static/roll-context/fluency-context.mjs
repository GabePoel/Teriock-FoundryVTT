import executableContext from "./executable-context.mjs";

/** @returns {Record<string, string>} */
export default function fluencyContext() {
  const context = {
    ...executableContext(),
    revealed: _loc("TERIOCK.REVEALABLE.FIELDS.revealed.label"),
    "type.fluency": _loc("TYPES.ActiveEffect.fluency"),
  };
  Object.entries(TERIOCK.CONFIG.tradecraft.fields).forEach(([k, v]) => {
    context[`field.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.FLUENCY.field", { name: v.label });
  });

  Object.entries(TERIOCK.CONFIG.tradecraft.tradecrafts).forEach(([k, v]) => {
    context[`tradecraft.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.FLUENCY.tradecraft", { name: v.label });
  });
  Hooks.callAll("teriock.buildFluencyRollContext", context);
  return context;
}
