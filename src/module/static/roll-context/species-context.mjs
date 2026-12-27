import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";
import stattedContext from "./statted-context.mjs";
import taxonomyContext from "./taxonomy-context.mjs";

/** @returns {Record<string, string>} */
export default function speciesContext() {
  const context = {
    ...executableContext(),
    "type.species": _loc("TYPES.Item.species"),

    br: _loc("TERIOCK.SPECIES.FIELDS.br.label"),

    ...stattedContext(),

    lifespan: _loc("TERIOCK.SPECIES.FIELDS.lifespan.max.label"),
    "lifespan.adulthood": _loc("TERIOCK.SPECIES.FIELDS.lifespan.adulthood.label"),
    "lifespan.enabled": _loc("TERIOCK.ROLL_CONTEXT.SPECIES.lifespanEnabled"),
    "lifespan.max": _loc("TERIOCK.SPECIES.FIELDS.lifespan.max.label"),
    morph: _loc("TERIOCK.ROLL_CONTEXT.SPECIES.morph"),
    "morph.primary": _loc("TERIOCK.ROLL_CONTEXT.SPECIES.morphPrimary"),
    size: _loc("TERIOCK.SPECIES.FIELDS.size.value.label"),
    "size.enabled": _loc("TERIOCK.ROLL_CONTEXT.SPECIES.sizeEnabled"),
    "size.max": _loc("TERIOCK.SPECIES.FIELDS.size.max.label"),
    "size.min": _loc("TERIOCK.SPECIES.FIELDS.size.min.label"),
    ...metaphysicsContext(),
    ...taxonomyContext(),
  };
  Hooks.callAll("teriock.buildSpeciesRollContext", context);
  return context;
}
