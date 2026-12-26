import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";
import stattedContext from "./statted-context.mjs";
import taxonomyContext from "./taxonomy-context.mjs";

const mountContext = {
  ...executableContext,
  "type.mount": "TYPES.Item.mount",

  attuned: "TERIOCK.ATTUNEMENT.Attuned",
  "mount.type": "TERIOCK.MOUNT.FIELDS.creatureType.label",
  mounted: "TERIOCK.MOUNT.FIELDS.mounted.label",
  price: "TERIOCK.PRICE.FIELDS.price.label",
  tier: "TERIOCK.ATTUNABLE.FIELDS.tier.raw.label",

  ...stattedContext,
};

export default mountContext;

preLocalizeObject("ROLL_CONTEXT.mount");
Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(mountContext, metaphysicsContext);
});
Hooks.once("teriock.taxonomyContextInit", () => {
  Object.assign(mountContext, taxonomyContext);
});

Hooks.once("teriock.identifiersInit", () => {
  Object.entries(game.teriock.identifiers.getNames("creature", { permission: "LIMITED" })).forEach(([k, name]) => {
    mountContext[`mount.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.MOUNT.mount", { name });
  });
});
