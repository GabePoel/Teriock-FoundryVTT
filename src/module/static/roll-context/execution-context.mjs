import { preLocalizeObject } from "../../helpers/localization.mjs";

/** Filled in with actor data and execution namespaces once identifiers are initialized. */
const executionContext = {
  a: "TERIOCK.ROLL_CONTEXT.Execution.a",
  "angle.dragon": "TERIOCK.ROLL_CONTEXT.Execution.angleDragon",
  "angle.normal": "TERIOCK.ROLL_CONTEXT.Execution.angleNormal",
  c: "TERIOCK.ROLL_CONTEXT.Common.c",
  h: "TERIOCK.ROLL_CONTEXT.Execution.h",
  m: "TERIOCK.ROLL_CONTEXT.Execution.m",
};

export default executionContext;

preLocalizeObject("ROLL_CONTEXT.execution");
