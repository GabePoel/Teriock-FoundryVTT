import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

const insanityContext = { ...executableContext, "type.insanity": "TYPES.ActiveEffect.insanity" };

export default insanityContext;

Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(insanityContext, metaphysicsContext);
});

preLocalizeObject("ROLL_CONTEXT.insanity");
