import { preLocalizeObject } from "../../helpers/localization.mjs";

/** Filled in with actor data and execution namespaces once identifiers are initialized. */
const executionContext = {
  a: "TERIOCK.ROLL_CONTEXT.EXECUTION.a",
  "angle.dragon": "TERIOCK.ROLL_CONTEXT.EXECUTION.angleDragon",
  "angle.normal": "TERIOCK.ROLL_CONTEXT.EXECUTION.angleNormal",
  c: "TERIOCK.ROLL_CONTEXT.COMMON.c",
  h: "TERIOCK.ROLL_CONTEXT.EXECUTION.h",
  m: "TERIOCK.ROLL_CONTEXT.EXECUTION.m",
};

export default executionContext;

preLocalizeObject("ROLL_CONTEXT.execution");
Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.stat).forEach(([k, v]) => {
    executionContext[`spent.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.EXECUTION.spent", { name: v.abbreviation });
  });
});
