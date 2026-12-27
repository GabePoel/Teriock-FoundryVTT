import executableContext from "./executable-context.mjs";

/** @returns {Record<string, string>} */
export default function archetypeContext() {
  const context = {
    ...executableContext(),
    "av.max": _loc("TERIOCK.ITEM.FIELDS.maxAv.label"),
    "type.archetype": _loc("TYPES.Item.archetype"),
  };
  Hooks.callAll("teriock.buildArchetypeRollContext", context);
  return context;
}
