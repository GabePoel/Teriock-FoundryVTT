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

Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.effect.kind).forEach(([k, v]) => {
    holidayContext[`kind.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Common.kind", { name: v.label });
  });
});
