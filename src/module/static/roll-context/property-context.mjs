import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

const propertyContext = {
  ...executableContext,
  "type.property": "TYPES.ActiveEffect.property",

  "dmg.extra": "TERIOCK.ROLL_CONTEXT.Property.extraDamage",
};

export default propertyContext;

preLocalizeObject("ROLL_CONTEXT.property");
Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.effect.kind).forEach(([k, v]) => {
    propertyContext[`kind.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Common.kind", { name: v.label });
  });
  Object.entries(game.teriock.identifiers.getNames("damage", { permission: "LIMITED" })).forEach(([k, name]) => {
    propertyContext[`dmg.type.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Property.damageType", { name });
  });
});

Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(propertyContext, metaphysicsContext);
});
