import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

/** @returns {Record<string, string>} */
export default function sorceryContext() {
  const context = {
    ...executableContext(),
    "type.sorcery": _loc("TYPES.Item.sorcery"),

    "av.max": _loc("TERIOCK.ITEM.FIELDS.maxAv.label"),
    ...metaphysicsContext(),
  };
  Hooks.callAll("teriock.buildSorceryRollContext", context);
  return context;
}
