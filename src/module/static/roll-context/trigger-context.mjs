import documentContext from "./document-context.mjs";

/**
 * Widget formulas can run from a fired trigger.
 * @returns {Record<string, string>}
 */
export default function triggerContext() {
  const context = {
    "trigger.amount": _loc("TERIOCK.ROLL_CONTEXT.TRIGGER.amount"),
    "trigger.mode.exact": _loc("TERIOCK.ROLL_CONTEXT.TRIGGER.modeExact"),
    "trigger.mode.greedy": _loc("TERIOCK.ROLL_CONTEXT.TRIGGER.modeGreedy"),

    "this.ability": _loc("TERIOCK.ROLL_CONTEXT.RELATION.ability"),
    "this.actor": _loc("TERIOCK.ROLL_CONTEXT.RELATION.actor"),
    "this.armament": _loc("TERIOCK.ROLL_CONTEXT.RELATION.armament"),
    "this.effect": _loc("TERIOCK.ROLL_CONTEXT.RELATION.effect"),
    "this.exec": _loc("TERIOCK.ROLL_CONTEXT.RELATION.exec"),
    "this.item": _loc("TERIOCK.ROLL_CONTEXT.RELATION.item"),
  };
  Object.entries(TERIOCK.CONFIG.attribute).forEach(([k, v]) => {
    context[`trigger.feat.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.TRIGGER.feat", { name: v.abbreviation });
  });
  Object.entries(TERIOCK.CONFIG.tradecraft.tradecrafts).forEach(([k, v]) => {
    context[`trigger.tradecraft.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.TRIGGER.tradecraft", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.hack).forEach(([k, v]) => {
    context[`trigger.hack.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.TRIGGER.hack", { part: v.part });
  });
  Object.assign(context, documentContext());
  Hooks.callAll("teriock.buildTriggerRollContext", context);
  return context;
}
