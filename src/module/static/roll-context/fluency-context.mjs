import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";

const fluencyContext = {
  ...executableContext,
  revealed: "TERIOCK.SYSTEMS.Revealable.FIELDS.revealed.label",
  "type.fluency": "TYPES.ActiveEffect.fluency",
};

export default fluencyContext;

preLocalizeObject("ROLL_CONTEXT.fluency");
Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.tradecraft.fields).forEach(([k, v]) => {
    fluencyContext[`field.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Fluency.field", { name: v.label });
  });

  Object.entries(TERIOCK.CONFIG.tradecraft.tradecrafts).forEach(([k, v]) => {
    fluencyContext[`tradecraft.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Fluency.tradecraft", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.kind.default).forEach(([k, v]) => {
    fluencyContext[`kind.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Common.kind", { name: v.label });
  });
});
