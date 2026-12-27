import affiliationContext from "./affiliation-context.mjs";
import simpleContext from "./simple-context.mjs";

/** @returns {Record<string, string>} */
export default function backstoryContext() {
  const context = {
    "av.max": _loc("TERIOCK.ITEM.FIELDS.maxAv.label"),
    social: _loc("TERIOCK.SOCIAL_STATUS.FIELDS.socialStatus.label"),
    "type.backstory": _loc("TYPES.Item.backstory"),
    ...affiliationContext(),
    ...simpleContext(),
  };
  Hooks.callAll("teriock.buildBackstoryRollContext", context);
  return context;
}
