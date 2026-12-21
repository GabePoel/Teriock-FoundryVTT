import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

const consequenceContext = {
  ...executableContext,
  morph: "TERIOCK.MORPH.FIELDS.morph.enabled.label",
  "morph.primary": "TERIOCK.ROLL_CONTEXT.MORPH.primary",
  "type.consequence": "TYPES.ActiveEffect.consequence",
};

export default consequenceContext;

Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(consequenceContext, metaphysicsContext);
});

preLocalizeObject("ROLL_CONTEXT.consequence");
