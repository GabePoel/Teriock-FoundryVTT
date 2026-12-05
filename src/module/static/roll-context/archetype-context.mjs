import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";

const archetypeContext = {
  ...executableContext,
  "av.max": "TERIOCK.SYSTEMS.BaseItem.FIELDS.maxAv.label",
  "type.archetype": "TYPES.Item.archetype",
};

export default archetypeContext;

preLocalizeObject("ROLL_CONTEXT.archetype");

Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.kind.default).forEach(([k, v]) => {
    archetypeContext[`kind.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Common.kind", { name: v.label });
  });
});
