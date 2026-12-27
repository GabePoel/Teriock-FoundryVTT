import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";
import stattedContext from "./statted-context.mjs";
import taxonomyContext from "./taxonomy-context.mjs";

/** @returns {Record<string, string>} */
export default function mountContext() {
  const context = {
    ...executableContext(),
    "type.mount": _loc("TYPES.Item.mount"),

    attuned: _loc("TERIOCK.ATTUNEMENT.Attuned"),
    "mount.type": _loc("TERIOCK.MOUNT.FIELDS.creatureType.label"),
    mounted: _loc("TERIOCK.MOUNT.FIELDS.mounted.label"),
    price: _loc("TERIOCK.PRICE.FIELDS.price.label"),
    tier: _loc("TERIOCK.ATTUNABLE.FIELDS.tier.raw.label"),

    ...stattedContext(),
    ...metaphysicsContext(),
    ...taxonomyContext(),
  };
  Object.entries(game.teriock.identifiers.getNames("creature", { permission: "LIMITED" })).forEach(([k, name]) => {
    context[`mount.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.MOUNT.mount", { name });
  });
  Hooks.callAll("teriock.buildMountRollContext", context);
  return context;
}
