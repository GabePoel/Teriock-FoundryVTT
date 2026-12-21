import { preLocalizeObject } from "../../helpers/localization.mjs";

/** Filled in with document data once identifiers are initialized. */
const triggerContext = {
  "trigger.amount": "TERIOCK.ROLL_CONTEXT.TRIGGER.amount",
  "trigger.mode.exact": "TERIOCK.ROLL_CONTEXT.TRIGGER.modeExact",
  "trigger.mode.greedy": "TERIOCK.ROLL_CONTEXT.TRIGGER.modeGreedy",

  "this.ability": "TERIOCK.ROLL_CONTEXT.RELATION.ability",
  "this.actor": "TERIOCK.ROLL_CONTEXT.RELATION.actor",
  "this.armament": "TERIOCK.ROLL_CONTEXT.RELATION.armament",
  "this.effect": "TERIOCK.ROLL_CONTEXT.RELATION.effect",
  "this.exec": "TERIOCK.ROLL_CONTEXT.RELATION.exec",
  "this.item": "TERIOCK.ROLL_CONTEXT.RELATION.item",
};

export default triggerContext;

preLocalizeObject("ROLL_CONTEXT.trigger");
Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.attribute).forEach(([k, v]) => {
    triggerContext[`trigger.feat.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.TRIGGER.feat", { name: v.abbreviation });
  });
  Object.entries(TERIOCK.CONFIG.tradecraft.tradecrafts).forEach(([k, v]) => {
    triggerContext[`trigger.tradecraft.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.TRIGGER.tradecraft", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.hack).forEach(([k, v]) => {
    triggerContext[`trigger.hack.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.TRIGGER.hack", { part: v.part });
  });
});
