import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";
import stattedContext from "./statted-context.mjs";
import taxonomyContext from "./taxonomy-context.mjs";

const speciesContext = {
  ...executableContext,
  "type.species": "TYPES.Item.species",

  br: "TERIOCK.SYSTEMS.Species.FIELDS.br.label",

  ...stattedContext,

  lifespan: "TERIOCK.SYSTEMS.Species.FIELDS.lifespan.max.label",
  "lifespan.adulthood": "TERIOCK.SYSTEMS.Species.FIELDS.lifespan.adulthood.label",
  "lifespan.enabled": "TERIOCK.ROLL_CONTEXT.Species.lifespanEnabled",
  "lifespan.max": "TERIOCK.SYSTEMS.Species.FIELDS.lifespan.max.label",
  morph: "TERIOCK.ROLL_CONTEXT.Species.morph",
  "morph.primary": "TERIOCK.ROLL_CONTEXT.Species.morphPrimary",
  size: "TERIOCK.SYSTEMS.Species.FIELDS.size.value.label",
  "size.enabled": "TERIOCK.ROLL_CONTEXT.Species.sizeEnabled",
  "size.max": "TERIOCK.SYSTEMS.Species.FIELDS.size.max.label",
  "size.min": "TERIOCK.SYSTEMS.Species.FIELDS.size.min.label",
};

export default speciesContext;

preLocalizeObject("ROLL_CONTEXT.species");
Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(speciesContext, metaphysicsContext);
});
Hooks.once("teriock.taxonomyContextInit", () => {
  Object.assign(speciesContext, taxonomyContext);
});
Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.kind.default).forEach(([k, v]) => {
    speciesContext[`kind.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Common.kind", { name: v.label });
  });
});
