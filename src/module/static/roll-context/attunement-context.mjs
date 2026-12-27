import executableContext from "./executable-context.mjs";

/** @returns {Record<string, string>} */
export default function attunementContext() {
  const context = {
    ...executableContext(),
    "type.attunement": _loc("TYPES.ActiveEffect.attunement"),

    target: _loc("TERIOCK.ATTUNEMENT.FIELDS.target.label"),
    tier: _loc("TERIOCK.ATTUNEMENT.FIELDS.tier.label"),
  };
  Hooks.callAll("teriock.buildAttunementRollContext", context);
  return context;
}
