import { preLocalizeObject } from "../../helpers/localization.mjs";
import consumableContext from "./consumable-context.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

const resourceContext = {
  ...consumableContext,
  ...executableContext,
  "type.resource": "TYPES.ActiveEffect.resource",

  revealed: "TERIOCK.SYSTEMS.Revealable.FIELDS.revealed.label",
};

export default resourceContext;

Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(resourceContext, metaphysicsContext);
});

preLocalizeObject("ROLL_CONTEXT.resource");
