import { preLocalizeObject } from "../../helpers/localization.mjs";

const executableContext = {
  c: "TERIOCK.ROLL_CONTEXT.Common.c",
  fluent: "TERIOCK.SCHEMA.Competence.choices.2",
  proficient: "TERIOCK.SCHEMA.Competence.choices.1",
};

export default executableContext;

preLocalizeObject("ROLL_CONTEXT.executable");
