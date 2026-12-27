/** @returns {Record<string, string>} */
export default function commonContext() {
  const context = {
    name: _loc("DOCUMENT.FIELDS.name.label"),
    "parent.name": _loc("TERIOCK.ROLL_CONTEXT.COMMON.parentName"),
  };
  Hooks.callAll("teriock.buildCommonRollContext", context);
  return context;
}
