import { preLocalizeObject } from "../../helpers/localization.mjs";

const executableContext = {
  c: "TERIOCK.ROLL_CONTEXT.Common.c",
  fluent: "TERIOCK.SCHEMA.Competence.choices.2",
  proficient: "TERIOCK.SCHEMA.Competence.choices.1",

  "kind.bespoke": "TERIOCK.ROLL_CONTEXT.Kind.bespoke",
  "kind.mixed": "TERIOCK.ROLL_CONTEXT.Kind.mixed",
  "kind.mundane": "TERIOCK.ROLL_CONTEXT.Kind.mundane",
  "kind.negative": "TERIOCK.ROLL_CONTEXT.Kind.negative",
  "kind.neutral": "TERIOCK.ROLL_CONTEXT.Kind.neutral",
  "kind.partial": "TERIOCK.ROLL_CONTEXT.Kind.partial",
  "kind.positive": "TERIOCK.ROLL_CONTEXT.Kind.positive",
  "kind.wondrous": "TERIOCK.ROLL_CONTEXT.Kind.wondrous",
};

export default executableContext;

preLocalizeObject("ROLL_CONTEXT.executable");
