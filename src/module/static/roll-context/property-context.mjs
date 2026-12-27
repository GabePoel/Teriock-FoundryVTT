import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

/** @returns {Record<string, string>} */
export default function propertyContext() {
  const context = {
    ...executableContext(),
    "type.property": _loc("TYPES.ActiveEffect.property"),

    "dmg.extra": _loc("TERIOCK.PROPERTY.FIELDS.extraDamage.label"),
    ...metaphysicsContext(),
  };
  Object.entries(game.teriock.identifiers.getNames("damage", { permission: "LIMITED" })).forEach(([k, name]) => {
    context[`dmg.type.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.damageType", { name });
  });
  Hooks.callAll("teriock.buildPropertyRollContext", context);
  return context;
}
