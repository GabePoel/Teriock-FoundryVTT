import simpleContext from "./simple-context.mjs";

/** @returns {Record<string, string>} */
export default function contractContext() {
  const context = {
    attuned: _loc("TERIOCK.ATTUNEMENT.Attuned"),
    "av.max": _loc("TERIOCK.ITEM.FIELDS.maxAv.label"),
    tier: _loc("TERIOCK.ATTUNABLE.FIELDS.tier.raw.label"),
    ...simpleContext(),
  };
  Hooks.callAll("teriock.buildContractRollContext", context);
  return context;
}
