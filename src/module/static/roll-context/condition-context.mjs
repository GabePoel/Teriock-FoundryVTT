import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";

const conditionContext = {
  ...executableContext,
  morph: "TERIOCK.MORPH.FIELDS.morph.enabled.label",
  "morph.primary": "TERIOCK.ROLL_CONTEXT.MORPH.primary",
  "type.condition": "TYPES.ActiveEffect.condition",
};

export default conditionContext;

preLocalizeObject("ROLL_CONTEXT.condition");
