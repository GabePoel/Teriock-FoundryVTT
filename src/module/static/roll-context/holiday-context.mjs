import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

const holidayContext = {
  ...executableContext,
  morph: "TERIOCK.MORPH.FIELDS.morph.enabled.label",
  "morph.primary": "TERIOCK.ROLL_CONTEXT.MORPH.primary",
  "type.holiday": "TYPES.ActiveEffect.holiday",
};

export default holidayContext;

Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(holidayContext, metaphysicsContext);
});

preLocalizeObject("ROLL_CONTEXT.holiday");
