/** @returns {Record<string, string>} */
export default function executableContext() {
  const context = {
    c: _loc("TERIOCK.ROLL_CONTEXT.COMMON.c"),
    fluent: _loc("TERIOCK.COMPETENCE.Fluent"),
    proficient: _loc("TERIOCK.COMPETENCE.Proficient"),

    "kind.bespoke": _loc("TERIOCK.ROLL_CONTEXT.KIND.bespoke"),
    "kind.mixed": _loc("TERIOCK.ROLL_CONTEXT.KIND.mixed"),
    "kind.mundane": _loc("TERIOCK.ROLL_CONTEXT.KIND.mundane"),
    "kind.negative": _loc("TERIOCK.ROLL_CONTEXT.KIND.negative"),
    "kind.neutral": _loc("TERIOCK.ROLL_CONTEXT.KIND.neutral"),
    "kind.partial": _loc("TERIOCK.ROLL_CONTEXT.KIND.partial"),
    "kind.positive": _loc("TERIOCK.ROLL_CONTEXT.KIND.positive"),
    "kind.wondrous": _loc("TERIOCK.ROLL_CONTEXT.KIND.wondrous"),
  };
  Hooks.callAll("teriock.buildExecutableRollContext", context);
  return context;
}
