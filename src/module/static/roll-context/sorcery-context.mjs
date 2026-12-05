import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

const sorceryContext = {
  ...executableContext,
  "type.sorcery": "TYPES.Item.sorcery",

  "av.max": "TERIOCK.SYSTEMS.BaseItem.FIELDS.maxAv.label",
};

export default sorceryContext;

preLocalizeObject("ROLL_CONTEXT.sorcery");
Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.kind.default).forEach(([k, v]) => {
    sorceryContext[`kind.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Common.kind", { name: v.label });
  });
});

Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(sorceryContext, metaphysicsContext);
});
