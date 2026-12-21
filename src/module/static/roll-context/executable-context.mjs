import { preLocalizeObject } from "../../helpers/localization.mjs";

const executableContext = {
  c: "TERIOCK.ROLL_CONTEXT.COMMON.c",
  fluent: "TERIOCK.COMPETENCE.Fluent",
  proficient: "TERIOCK.COMPETENCE.Proficient",

  "kind.bespoke": "TERIOCK.ROLL_CONTEXT.KIND.bespoke",
  "kind.mixed": "TERIOCK.ROLL_CONTEXT.KIND.mixed",
  "kind.mundane": "TERIOCK.ROLL_CONTEXT.KIND.mundane",
  "kind.negative": "TERIOCK.ROLL_CONTEXT.KIND.negative",
  "kind.neutral": "TERIOCK.ROLL_CONTEXT.KIND.neutral",
  "kind.partial": "TERIOCK.ROLL_CONTEXT.KIND.partial",
  "kind.positive": "TERIOCK.ROLL_CONTEXT.KIND.positive",
  "kind.wondrous": "TERIOCK.ROLL_CONTEXT.KIND.wondrous",
};

export default executableContext;

preLocalizeObject("ROLL_CONTEXT.executable");
