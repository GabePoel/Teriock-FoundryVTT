import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

const insanityContext = { ...executableContext, "type.insanity": "TYPES.ActiveEffect.insanity" };

export default insanityContext;

Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(insanityContext, metaphysicsContext);
});

preLocalizeObject("ROLL_CONTEXT.insanity");

Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.kind.default).forEach(([k, v]) => {
    insanityContext[`kind.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Common.kind", { name: v.label });
  });
});
