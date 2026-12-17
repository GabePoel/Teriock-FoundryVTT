import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

const hackContext = {
  ...executableContext,
  "hack.part": "TERIOCK.SYSTEMS.Hack.FIELDS.part.label",
  "type.hack": "TYPES.ActiveEffect.hack",
};

export default hackContext;

preLocalizeObject("ROLL_CONTEXT.hack");
Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(hackContext, metaphysicsContext);
});
Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.kind.default).forEach(([k, v]) => {
    hackContext[`kind.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Common.kind", { name: v.label });
  });
});
