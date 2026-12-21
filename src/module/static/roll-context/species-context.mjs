import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";
import stattedContext from "./statted-context.mjs";
import taxonomyContext from "./taxonomy-context.mjs";

const speciesContext = {
  ...executableContext,
  "type.species": "TYPES.Item.species",

  br: "TERIOCK.SPECIES.FIELDS.br.label",

  ...stattedContext,

  lifespan: "TERIOCK.SPECIES.FIELDS.lifespan.max.label",
  "lifespan.adulthood": "TERIOCK.SPECIES.FIELDS.lifespan.adulthood.label",
  "lifespan.enabled": "TERIOCK.ROLL_CONTEXT.SPECIES.lifespanEnabled",
  "lifespan.max": "TERIOCK.SPECIES.FIELDS.lifespan.max.label",
  morph: "TERIOCK.ROLL_CONTEXT.SPECIES.morph",
  "morph.primary": "TERIOCK.ROLL_CONTEXT.SPECIES.morphPrimary",
  size: "TERIOCK.SPECIES.FIELDS.size.value.label",
  "size.enabled": "TERIOCK.ROLL_CONTEXT.SPECIES.sizeEnabled",
  "size.max": "TERIOCK.SPECIES.FIELDS.size.max.label",
  "size.min": "TERIOCK.SPECIES.FIELDS.size.min.label",
};

export default speciesContext;

preLocalizeObject("ROLL_CONTEXT.species");
Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(speciesContext, metaphysicsContext);
});
Hooks.once("teriock.taxonomyContextInit", () => {
  Object.assign(speciesContext, taxonomyContext);
});
