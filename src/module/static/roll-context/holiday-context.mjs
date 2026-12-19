import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

const holidayContext = {
  ...executableContext,
  morph: "TERIOCK.SCHEMA.Morph.enabled.label",
  "morph.primary": "TERIOCK.ROLL_CONTEXT.Morph.primary",
  "type.holiday": "TYPES.ActiveEffect.holiday",
};

export default holidayContext;

Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(holidayContext, metaphysicsContext);
});

preLocalizeObject("ROLL_CONTEXT.holiday");
