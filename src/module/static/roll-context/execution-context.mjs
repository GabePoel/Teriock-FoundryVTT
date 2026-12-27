import abilityContext from "./ability-context.mjs";
import actorContext from "./actor-context.mjs";
import armamentContext from "./armament-context.mjs";
import childContext from "./child-context.mjs";
import commonContext from "./common-context.mjs";

/**
 * Prefix the keys of a context and name its labels after the namespace.
 * @param {keyof typeof TERIOCK.CONST.ROLL_DATA_NAMESPACES} prefix
 * @param {Record<string, string>} context
 * @returns {Record<string, string>}
 */
export function namespaceContext(prefix, context) {
  const label = TERIOCK.CONST.ROLL_DATA_NAMESPACES[prefix];
  return Object.fromEntries(Object.entries(context).map(([k, name]) => [`${prefix}.${k}`, _loc(label, { name })]));
}

/**
 * Executions have the full actor roll data and also the documents involved in the execution.
 * @returns {Record<string, string>}
 */
export default function executionContext() {
  const context = {
    a: _loc("TERIOCK.ROLL_CONTEXT.EXECUTION.a"),
    "angle.dragon": _loc("TERIOCK.ROLL_CONTEXT.EXECUTION.angleDragon"),
    "angle.normal": _loc("TERIOCK.ROLL_CONTEXT.EXECUTION.angleNormal"),
    c: _loc("TERIOCK.ROLL_CONTEXT.COMMON.c"),
    h: _loc("TERIOCK.ROLL_CONTEXT.EXECUTION.h"),
    m: _loc("TERIOCK.ROLL_CONTEXT.EXECUTION.m"),
  };
  Object.entries(TERIOCK.CONFIG.stat).forEach(([k, v]) => {
    context[`spent.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.EXECUTION.spent", { name: v.abbreviation });
  });
  const armament = { ...commonContext(), ...armamentContext() };
  Object.assign(
    context,
    actorContext(),
    namespaceContext("exec", childContext()),
    namespaceContext("ability", { ...commonContext(), ...abilityContext() }),
    namespaceContext("armament", armament),
    namespaceContext("ammunition", armament),
  );
  Hooks.callAll("teriock.buildExecutionRollContext", context);
  return context;
}
